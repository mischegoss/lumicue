/*
 * Plays every round hundreds of times and prints how hard it is for each kind of player.
 * Use it to check that a round is not too easy or too hard.
 *   node tools/test-rounds.cjs        (add a number to play that many games of each)
 *
 * Each box says how many swings a round takes (typical, then for the unluckiest 1 in 10),
 * and how often the cord got so knotted that the player had to start the round over.
 * The rounds are played side by side, one worker each, to save time.
 */
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const path = require('path');
const { pathToFileURL } = require('url');
const GAMES = Number(process.argv[2]) || 100;
const TOO_MANY_KNOTS = 4; // these two are the same as in main.js
const EXTRA_MISSES = 2;
const GIVE_UP = 40; // swings

const load = (name) => import(pathToFileURL(path.join(__dirname, '../public/js/on-hold-cord', name)));
const between = (low, high) => low + Math.random() * (high - low);
const eitherSide = () => (Math.random() < 0.5 ? -1 : 1);

async function playRound(number) {
  globalThis.Matter = require('../public/js/vendor/matter.min.js');
  const { ROUNDS } = await load('rounds.js');
  const { canReach, createWorld, HOOK, pullTo, REST } = await load('physics.js');
  const plan = ROUNDS[number];

  /** Pulls any old way. */
  const guesser = (world, knots) => pullTo(eitherSide() * between(30, 170), between(-10, 210), knots);

  /** Picks somebody in reach and matches the cord to them, give or take. With practice, pulls wide from the far side. */
  const aimer = (sloppy, isPracticed) => (world, knots) => {
    const targets = world.left().filter(({ body }) => canReach(body.position, knots));
    const { x, y } = targets[Math.floor(Math.random() * targets.length)].body.position;
    const length = Math.hypot(x - HOOK.x, y - HOOK.y) + between(-sloppy, sloppy);
    const across = Math.min(between(isPracticed ? 145 : 100, 170), length * 0.95);
    const down = Math.sqrt(length * length - across * across);
    const side = isPracticed && Math.abs(x - HOOK.x) > 30 ? Math.sign(HOOK.x - x) : eitherSide();
    return pullTo(side * across, HOOK.y + down - REST.y, knots);
  };

  const setUp = () => {
    const world = createWorld(plan);
    for (let t = 0; t < 60; t++) world.step();
    if (world.left().length !== plan.who.length) throw new Error(`Round ${number + 1} falls over by itself`);
    return world;
  };

  const row = { round: number + 1 };
  for (const [name, choose] of Object.entries({ guesser, beginner: aimer(60), practiced: aimer(25, true) })) {
    const counts = [];
    let gamesStartedOver = 0;
    let flung = 0;
    for (let g = 0; g < GAMES; g++) {
      let world = setUp();
      let knots = 0;
      let extraMisses = 0;
      let swings = 0;
      let startedOver = false;
      while (world.left().length && swings < GIVE_UP) {
        if (extraMisses === EXTRA_MISSES || !world.left().some(({ body }) => canReach(body.position, knots))) {
          world = setUp();
          knots = 0;
          extraMisses = 0;
          startedOver = true;
        }
        const before = world.left().length;
        world.swing(choose(world, knots));
        do {
          world.step();
          flung += world.flung.length;
        } while (!world.isSettled());
        swings += 1;
        if (!world.wasStuck && world.left().length === before) {
          if (knots === TOO_MANY_KNOTS) extraMisses += 1;
          else knots += 1;
        }
      }
      counts.push(world.left().length ? Infinity : swings);
      if (startedOver) gamesStartedOver += 1;
    }
    counts.sort((a, b) => a - b);
    const show = (n) => (n === Infinity ? `${GIVE_UP}+` : n);
    row[name] = `${show(counts[GAMES / 2])} to ${show(counts[GAMES * 0.9])}, over ${Math.round((gamesStartedOver / GAMES) * 100)}%`;
    if (name === 'beginner') row['flung each round'] = (flung / GAMES).toFixed(1);
  }
  return row;
}

if (isMainThread) {
  (async () => {
    const { ROUNDS } = await load('rounds.js');
    const rows = await Promise.all(
      ROUNDS.map(
        (_, number) =>
          new Promise((done, fail) => {
            new Worker(__filename, { workerData: number, argv: process.argv.slice(2) }).once('message', done).once('error', fail);
          }),
      ),
    );
    console.table(rows);
  })();
} else {
  playRound(workerData).then((row) => parentPort.postMessage(row));
}
