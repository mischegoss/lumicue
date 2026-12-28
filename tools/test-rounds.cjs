/*
 * Plays every round hundreds of times and prints how often each kind of player wins.
 * Use it to check that a round is not too easy or too hard.
 *   node tools/test-rounds.cjs
 */
globalThis.Matter = require('../public/js/vendor/matter.min.js');
const path = require('path');
const { pathToFileURL } = require('url');
const GAMES = 300;
const MISSES = 4; // when "Start over" pops up

const between = (low, high) => low + Math.random() * (high - low);
const eitherSide = () => (Math.random() < 0.5 ? -1 : 1);

(async () => {
  const load = (name) => import(pathToFileURL(path.join(__dirname, '../public/js/on-hold-cord', name)));
  const { ROUNDS } = await load('rounds.js');
  const { createWorld, HOOK, pullTo, REST } = await load('physics.js');

  /** Pulls any old way. */
  const guesser = () => pullTo(eitherSide() * between(30, 170), between(-10, 210));

  /** Picks somebody and matches the cord to them, give or take. */
  const aimer = (sloppy) => (world) => {
    const targets = world.left();
    const { x, y } = targets[Math.floor(Math.random() * targets.length)].body.position;
    const length = Math.hypot(x - HOOK.x, y - HOOK.y) + between(-sloppy, sloppy);
    const across = Math.min(between(100, 165), length * 0.95);
    const down = Math.sqrt(length * length - across * across);
    return pullTo(eitherSide() * across, HOOK.y + down - REST.y);
  };

  const players = { guesser, beginner: aimer(60), practiced: aimer(20) };
  const report = ROUNDS.map((plan, i) => {
    const row = { round: i + 1 };
    for (const [name, choose] of Object.entries(players)) {
      const wins = Array(MISSES).fill(0);
      let swings = 0;
      let snags = 0;
      const stuck = {};
      for (let g = 0; g < GAMES; g++) {
        const world = createWorld(plan);
        for (let t = 0; t < 60; t++) world.step();
        if (world.left().length !== plan.who.length) throw new Error(`Round ${i + 1} falls over by itself`);
        let lost = 0;
        while (lost < MISSES && world.left().length) {
          const before = world.left().length;
          world.swing(choose(world));
          do world.step();
          while (!world.isSettled());
          swings += 1;
          if (world.wasStuck) snags += 1;
          else if (world.left().length === before) lost += 1;
        }
        if (!world.left().length) wins[lost] += 1;
        else world.left().forEach((c) => (stuck[c.name] = (stuck[c.name] || 0) + 1));
      }
      const percent = (n) => `${Math.round((n / GAMES) * 100)}%`;
      row[`${name}: no start over`] = percent(wins.reduce((a, b) => a + b));
      if (name === 'beginner') row['beginner: swings'] = (swings / GAMES).toFixed(1);
      if (name === 'beginner') row['beginner: stuck'] = `${Math.round((snags / swings) * 100)}%`;
      if (name === 'practiced') row['still standing'] = JSON.stringify(stuck);
    }
    return row;
  });
  console.table(report);
})();
