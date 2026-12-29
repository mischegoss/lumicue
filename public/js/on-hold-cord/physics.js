/*
 * What swings and falls. No drawing happens here.
 * The heavy lifting is done by Matter.js (js/vendor/matter.min.js, free to use, MIT license).
 */
const { Bodies, Body, Composite, Constraint, Engine, Query } = globalThis.Matter;

export const STEP = 1000 / 60; // one tick of the clock, in milliseconds
export const HOOK = { x: 200, y: 198 }; // where the cord is attached
export const REST = { x: 200, y: 268 }; // where the phone dangles
const DOWN_Y = 560; // anyone below this is knocked down
const OFF_SCREEN_Y = 900;
export const CHARACTER_SIZE = 66;
export const SMALLEST_PULL = 24; // sideways. Anything less is a tap or a change of mind.

const LONGEST_CORD = 300;
const KNOT_COST = 40; // how much cord each knot uses up. After two or three, the bottom shelf is out of reach.
const PHONE_REACH = 52; // the phone can still knock down somebody this far past the end of the cord. Measured, not guessed.
const SHORTEST_CORD = 60;
const SWING_POWER = 0.085; // speed for each step you pull sideways
const GRAVITY = 0.277;
const FLING_TIME = 29; // ticks in the air, after the cord hits somebody
const CORD_REACH = 60; // the cord only hits people at least this far above the phone. Lower ones get the phone itself.
const STUCK_FOR = 60; // ticks
const SNAG_CHANCE = 0.6; // rolled once a round. 0 means the cord never catches on a shelf.
const WHIP_SPEED = 8; // how fast the phone whips around once the cord catches
const SHORTEST_WHIP = 34; // with less loose cord than this, it slips off instead
const JOLT = 4.5; // how hard the shelf shakes when the phone comes loose
const LONGEST_WAIT = 300; // ticks before a small wobble stops holding up the next swing
const STILL_FOR = 45; // ticks
const LONGEST_JIGGLE = 720; // ticks after a swing
const GIVE_UP_WAITING = 600; // ticks before nothing does

/** How far the cord stretches with this many knots in it. */
export const longestCord = (knots) => LONGEST_CORD - KNOT_COST * knots;

/** Can a phone with this many knots in its cord still hit somebody here? */
export const canReach = ({ x, y }, knots) => Math.hypot(x - HOOK.x, y - HOOK.y) <= longestCord(knots) + PHONE_REACH;

/** Where the phone goes when it is pulled this far. The cord only stretches so much, and less with knots in it. */
export function pullTo(pullX, pullY, knots = 0) {
  const x = Math.max(24, Math.min(376, REST.x + pullX)) - HOOK.x;
  const y = Math.max(-20, REST.y + pullY - HOOK.y);
  const length = Math.hypot(x, y) || 1;
  const fixed = Math.max(SHORTEST_CORD, Math.min(longestCord(knots), length)) / length;
  return { x: HOOK.x + x * fixed, y: HOOK.y + y * fixed };
}

export function createWorld(plan) {
  const engine = Engine.create();
  engine.gravity.scale = GRAVITY / (STEP * STEP);

  const wall = (x) => Bodies.rectangle(x, 0, 60, 3000, { isStatic: true, friction: 0, collisionFilter: { category: 2 } });
  const shelves = plan.shelves.map(({ x, y, width }) =>
    Bodies.rectangle(x, y + 7, width, 14, { isStatic: true, friction: 0.5, collisionFilter: { category: 2 } }),
  );
  const characters = plan.who.map(({ name, x, on, up = 0 }) => {
    const width = CHARACTER_SIZE;
    const height = CHARACTER_SIZE;
    const y = plan.shelves[on].y - CHARACTER_SIZE * up - height / 2;
    const body = Bodies.rectangle(x, y, width * 0.92, height, {
      friction: 0.5,
      restitution: 0.12,
      density: 0.006, // heavy enough that a light tap will not do it
      chamfer: { radius: 6 },
    });
    return { name, width, height, body, perch: { x, y, isStacked: up > 0 }, isDown: false, isGone: false };
  });
  // Everywhere somebody can stand: where they all began, and the middle of each empty shelf
  const perches = [
    ...characters.map((c) => c.perch),
    ...plan.shelves
      .filter((_, i) => !plan.who.some(({ on }) => on === i))
      .map(({ x, y }) => ({ x, y: y - CHARACTER_SIZE / 2, isStacked: false })),
  ];
  // Far enough out that nobody gets wedged between a wall and a shelf
  Composite.add(engine.world, [wall(-85), wall(485), ...shelves, ...characters.map((c) => c.body)]);

  // The phone swings in front of the shelves and walls. It only bumps into characters, but its cord can catch.
  const phone = Bodies.circle(REST.x, REST.y, 21, { density: 0.02, frictionAir: 0.002, friction: 0.1, restitution: 0.2 });
  let cord = null;
  const world = { characters, phone, isSwinging: false, ticks: 0, stillTicks: 0, calmTicks: 0, turns: 0, stuckAt: 0, caught: null, flung: [], canSnag: !plan.isFinale && Math.random() < SNAG_CHANCE };
  let direction = 0;
  let stuckOn = null;
  let sides = []; // which side of the cord each shelf end was on, a tick ago

  const shelfEnds = plan.shelves.flatMap((shelf) =>
    [-1, 1].map((side) => ({ shelf, x: shelf.x + (side * shelf.width) / 2, y: shelf.y + 7 })),
  );
  const sideOfCord = ({ x, y }) =>
    Math.sign((phone.position.x - HOOK.x) * (y - HOOK.y) - (phone.position.y - HOOK.y) * (x - HOOK.x));

  /** Did the cord just sweep into the end of a shelf? Then it catches there, and the phone whips around it. */
  const catchOnShelf = () => {
    const before = sides;
    sides = shelfEnds.map(sideOfCord);
    if (!world.canSnag || !phone.isSolid || !before.length) return;
    const cordLength = Math.hypot(phone.position.x - HOOK.x, phone.position.y - HOOK.y);
    const hit = shelfEnds.findIndex((end, i) => {
      const loose = cordLength - Math.hypot(end.x - HOOK.x, end.y - HOOK.y);
      return before[i] && sides[i] && before[i] !== sides[i] && loose > SHORTEST_WHIP;
    });
    if (hit < 0) return;
    const { shelf, x, y } = shelfEnds[hit];
    world.canSnag = false;
    stuckOn = shelf;
    world.caught = { x, y, inward: Math.sign(shelf.x - x), turned: 0, spin: -before[hit], loose: Math.hypot(phone.position.x - x, phone.position.y - y) };
    world.caught.angle = Math.atan2(phone.position.y - y, phone.position.x - x);
    Composite.remove(engine.world, cord);
    cord = Constraint.create({ pointA: { x, y }, bodyB: phone, length: world.caught.loose, stiffness: 1 });
    Composite.add(engine.world, cord);
  };

  /** Winds the phone around the shelf once or so. When it hangs down again, it is properly stuck. */
  const whipAround = () => {
    const { caught } = world;
    const angle = Math.atan2(phone.position.y - caught.y, phone.position.x - caught.x);
    let step = angle - caught.angle;
    if (step > Math.PI) step -= Math.PI * 2;
    if (step < -Math.PI) step += Math.PI * 2;
    caught.angle = angle;
    caught.turned += step * caught.spin;
    cord.length = caught.loose * (1 - Math.min(0.3, Math.max(0, caught.turned) * 0.045));
    Body.setVelocity(phone, {
      x: -Math.sin(angle) * caught.spin * WHIP_SPEED,
      y: Math.cos(angle) * caught.spin * WHIP_SPEED,
    });
    const isHanging = caught.turned > 5 && Math.sin(angle) > 0.9;
    if (isHanging || world.ticks > LONGEST_WAIT - 110) {
      world.stuckAt = world.ticks;
      Composite.remove(engine.world, phone);
      Composite.remove(engine.world, cord);
    }
  };

  /** The cord pulls free, and gives whoever is on that shelf a good jolt. */
  const yankLoose = () => {
    const pull = Math.sign(HOOK.x - phone.position.x) || 1;
    for (const { body } of world.left()) {
      const isOnIt = Math.abs(body.position.x - stuckOn.x) < stuckOn.width / 2 + 20 && body.position.y < stuckOn.y;
      const isClose = stuckOn.y - body.position.y < CHARACTER_SIZE * 2;
      if (isOnIt && isClose) Body.setVelocity(body, { x: pull * JOLT, y: -JOLT });
    }
    world.reelIn();
  };

  const isAt = (body, { x, y }) => Math.abs(body.position.x - x) < CHARACTER_SIZE * 1.05 && Math.abs(body.position.y - y) < CHARACTER_SIZE * 0.8;
  const isSteady = ({ body, landsAt }) => !landsAt && body.speed < 0.3 && Math.abs(Math.sin(body.angle)) < 0.1;

  /** Room to land here? Not on top of anybody, or halfway through a shelf. */
  const isClear = (spot) =>
    !world.left().some(({ body }) => isAt(body, spot)) &&
    !plan.shelves.some(
      (shelf) =>
        Math.abs(shelf.x - spot.x) < (shelf.width + CHARACTER_SIZE) / 2 &&
        spot.y + CHARACTER_SIZE / 2 > shelf.y + 2 &&
        spot.y - CHARACTER_SIZE / 2 < shelf.y + 14,
    );

  /**
   * The cord sweeps across the shelves too. It is too light to knock anybody down, but it sends
   * them flying: to another shelf, or onto somebody's head. Some of them land upside down.
   */
  const whipWithCord = () => {
    for (const character of world.left()) {
      const { body } = character;
      const before = character.sideOfCord;
      character.sideOfCord = sideOfCord(body.position);
      if (!phone.isSolid || world.caught || character.wasFlung || !before || before === character.sideOfCord) continue;
      const cordLength = Math.hypot(phone.position.x - HOOK.x, phone.position.y - HOOK.y);
      if (Math.hypot(body.position.x - HOOK.x, body.position.y - HOOK.y) > cordLength - CORD_REACH) continue;
      // Behind the hook, there is no cord to be hit by
      if ((body.position.x - HOOK.x) * (phone.position.x - HOOK.x) + (body.position.y - HOOK.y) * (phone.position.y - HOOK.y) < 0) continue;
      const { x, y } = body.position;
      const isHoldingSomebodyUp = world.left().some((other) => other !== character && isAt(other.body, { x, y: y - CHARACTER_SIZE }));
      if (!isSteady(character) || isHoldingSomebodyUp) continue;
      const heads = world
        .left()
        .filter((other) => other !== character && isSteady(other))
        .map((other) => ({ x: other.body.position.x, y: other.body.position.y - CHARACTER_SIZE }));
      const spots = [...perches.filter((perch) => !perch.isStacked), ...heads].filter((spot) => isClear(spot));
      if (!spots.length) continue;
      const spot = spots[Math.floor(Math.random() * spots.length)];
      Composite.remove(engine.world, body);
      Body.setPosition(body, { x: spot.x, y: spot.y });
      Body.setAngle(body, Math.random() < 0.5 ? Math.PI : 0);
      Body.setVelocity(body, { x: 0, y: 0 });
      Body.setAngularVelocity(body, 0);
      Object.assign(character, { wasFlung: true, landsAt: world.ticks + FLING_TIME });
      world.flung.push({ character, fromX: x, fromY: y });
    }
  };

  /** Back on their feet, or their heads. If the phone is in the way, they hang in the air until it has gone by. */
  const landTheFlung = () => {
    for (const character of characters) {
      const { body, landsAt } = character;
      if (!landsAt || world.ticks < landsAt) continue;
      const isInTheWay = world.isSwinging && Math.hypot(phone.position.x - body.position.x, phone.position.y - body.position.y) < 75;
      if (isInTheWay) continue;
      character.landsAt = 0;
      Composite.add(engine.world, body);
    }
  };

  /**
   * Somebody finds a new perch: an empty one, or they trade places with a friend.
   * Gives back everybody who moved, and where they were.
   */
  world.changePerch = (character) => {
    if (!isSteady(character)) return [];
    const everybodyElse = world.left().filter((other) => other !== character);
    const friends = everybodyElse.filter(isSteady);
    const { x, y } = character.body.position;
    const isHoldingSomebodyUp = everybodyElse.some(({ body }) => isAt(body, { x, y: y - CHARACTER_SIZE }));
    const emptyPerches = perches.filter((perch) => !perch.isStacked && !world.left().some(({ body }) => isAt(body, perch)));
    const choices = [...friends, ...(isHoldingSomebodyUp ? [] : emptyPerches)];
    if (!choices.length) return [];
    const choice = choices[Math.floor(Math.random() * choices.length)];

    const put = (mover, spot, angle) => {
      const { x: fromX, y: fromY } = mover.body.position;
      Body.setPosition(mover.body, spot);
      Body.setAngle(mover.body, angle);
      Body.setVelocity(mover.body, { x: 0, y: 0 });
      Body.setAngularVelocity(mover.body, 0);
      return { character: mover, fromX, fromY };
    };
    if (!choice.body) return [put(character, { x: choice.x, y: choice.y }, 0)];
    const theirs = { spot: { ...choice.body.position }, angle: choice.body.angle };
    const mine = { spot: { x, y }, angle: character.body.angle };
    return [put(character, theirs.spot, theirs.angle), put(choice, mine.spot, mine.angle)];
  };

  const bodiesLeft = () => world.left().filter((c) => !c.landsAt).map((c) => c.body);
  const setSolid = (isSolid) => {
    phone.isSolid = isSolid;
    phone.collisionFilter.mask = isSolid ? 1 : 0;
  };

  /** Lets go of the phone from "from" (see pullTo). */
  world.swing = (from) => {
    const across = from.x - HOOK.x;
    const down = from.y - HOOK.y;
    const length = Math.hypot(across, down);
    const speed = Math.abs(across) * SWING_POWER;
    direction = -Math.sign(across);
    Body.setPosition(phone, from);
    Body.setVelocity(phone, { x: (direction * speed * down) / length, y: (speed * Math.abs(across)) / length });
    world.wasStuck = false;
    cord = Constraint.create({ pointA: HOOK, bodyB: phone, length, stiffness: 1 });
    setSolid(false);
    Composite.add(engine.world, [phone, cord]);
    Object.assign(world, { isSwinging: true, ticks: 0, calmTicks: 0, turns: 0, stuckAt: 0 });
    sides = [];
    characters.forEach((c) => Object.assign(c, { sideOfCord: 0, wasFlung: false }));
    world.caught = null;
  };

  world.reelIn = () => {
    if (!world.stuckAt) {
      Composite.remove(engine.world, phone);
      Composite.remove(engine.world, cord);
    }
    world.isSwinging = false;
    world.wasStuck = world.stuckAt > 0;
    world.caught = null;
    world.stuckAt = 0;
  };

  /** Moves everything one tick. Returns the characters that were just knocked down. */
  world.step = () => {
    // Letting go on top of somebody should not blast them away, so wait for a gap.
    if (world.isSwinging && !world.stuckAt && !phone.isSolid && !Query.collides(phone, bodiesLeft()).length) setSolid(true);
    Engine.update(engine, STEP);
    world.ticks += 1;
    world.flung = []; // whoever the cord hit this tick, and where they were
    landTheFlung();

    const knockedDown = characters.filter((c) => !c.isDown && c.body.position.y > DOWN_Y);
    knockedDown.forEach((c) => (c.isDown = true));
    for (const character of characters) {
      if (character.isGone || character.body.position.y < OFF_SCREEN_Y) continue;
      character.isGone = true;
      Composite.remove(engine.world, character.body);
    }

    // Out and back is one swing. Then the cord springs home.
    if (world.stuckAt) {
      if (world.ticks - world.stuckAt > STUCK_FOR) yankLoose();
    } else if (world.isSwinging) {
      if (world.caught) whipAround();
      else {
        whipWithCord();
        catchOnShelf();
      }
      if (!world.caught && phone.velocity.x * direction < -0.4) {
        direction = -direction;
        world.turns += 1;
      }
      if (!world.caught && (world.turns >= 2 || world.ticks > LONGEST_WAIT - 60)) world.reelIn();
    }
    const isMoving = (body) => body.speed > 0.35 || body.angularSpeed > 0.02;
    const isBusy = world.isSwinging || bodiesLeft().some(isMoving) || characters.some((c) => c.landsAt);
    world.calmTicks = isBusy ? 0 : world.calmTicks + 1;

    // Much fussier than "calm": it notices somebody very slowly tipping over.
    let isAnybodyMoving = world.isSwinging;
    for (const character of world.left()) {
      const { position, angle } = character.body;
      const last = character.last;
      if (character.landsAt || !last || Math.hypot(position.x - last.x, position.y - last.y) > 0.05 || Math.abs(angle - last.angle) > 0.0008) isAnybodyMoving = true;
      character.last = { x: position.x, y: position.y, angle };
    }
    world.stillTicks = isAnybodyMoving ? 0 : world.stillTicks + 1;
    return knockedDown;
  };

  world.left = () => characters.filter((c) => !c.isDown);
  /** Nobody has moved at all for a while, so nobody is about to fall. A villain can jiggle forever, so there is a limit. */
  world.isStill = () => world.stillTicks > STILL_FOR || (world.ticks > LONGEST_JIGGLE && !isAnybodyFalling());
  const isAnybodyFalling = () => world.left().some((c) => c.landsAt || c.body.speed > 1);
  world.isSettled = () =>
    world.calmTicks > 8 || (world.ticks > LONGEST_WAIT && !world.isSwinging && !isAnybodyFalling()) || world.ticks > GIVE_UP_WAITING;
  return world;
}
