/*
 * What swings and falls. No drawing happens here.
 * The heavy lifting is done by Matter.js (js/vendor/matter.min.js, free to use, MIT license).
 */
const { Bodies, Body, Composite, Constraint, Engine, Query } = globalThis.Matter;

export const STEP = 1000 / 60; // one tick of the clock, in milliseconds
export const HOOK = { x: 200, y: 198 }; // where the cord is attached
export const REST = { x: 200, y: 268 }; // where the phone dangles
export const SLOT_Y = 560; // the top of the shredder. Anyone below this is knocked down.
const OFF_SCREEN_Y = 900;
export const CHARACTER_SIZE = 66;
export const SMALLEST_PULL = 24; // sideways. Anything less is a tap or a change of mind.

const LONGEST_CORD = 300;
const SHORTEST_CORD = 60;
const SWING_POWER = 0.085; // speed for each step you pull sideways
const GRAVITY = 0.277;
const LONGEST_WAIT = 300; // ticks before we stop waiting for things to settle

/** Where the phone goes when it is pulled this far. The cord only stretches so much. */
export function pullTo(pullX, pullY) {
  const x = Math.max(24, Math.min(376, REST.x + pullX)) - HOOK.x;
  const y = Math.max(-20, REST.y + pullY - HOOK.y);
  const length = Math.hypot(x, y) || 1;
  const fixed = Math.max(SHORTEST_CORD, Math.min(LONGEST_CORD, length)) / length;
  return { x: HOOK.x + x * fixed, y: HOOK.y + y * fixed };
}

export function createWorld(level) {
  const engine = Engine.create();
  engine.gravity.scale = GRAVITY / (STEP * STEP);

  const wall = (x) => Bodies.rectangle(x, 0, 60, 3000, { isStatic: true, friction: 0, collisionFilter: { category: 2 } });
  const shelves = level.shelves.map(({ x, y, width }) =>
    Bodies.rectangle(x, y + 7, width, 14, { isStatic: true, friction: 0.5, collisionFilter: { category: 2 } }),
  );
  const characters = level.who.map(({ name, x, on, up = 0 }) => {
    const y = level.shelves[on].y - CHARACTER_SIZE * (up + 0.5);
    const body = Bodies.rectangle(x, y, CHARACTER_SIZE * 0.92, CHARACTER_SIZE, {
      friction: 0.12,
      restitution: 0.12,
      density: 0.001,
      chamfer: { radius: 6 },
    });
    return { name, body, isDown: false, isGone: false };
  });
  Composite.add(engine.world, [wall(-50), wall(450), ...shelves, ...characters.map((c) => c.body)]);

  // The phone swings in front of the shelves and walls. It only bumps into characters.
  const phone = Bodies.circle(REST.x, REST.y, 21, { density: 0.02, frictionAir: 0.002, friction: 0.1, restitution: 0.2 });
  let cord = null;
  const world = { characters, phone, isSwinging: false, ticks: 0, calmTicks: 0, turns: 0 };
  let direction = 0;

  const bodiesLeft = () => world.left().map((c) => c.body);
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
    cord = Constraint.create({ pointA: HOOK, bodyB: phone, length, stiffness: 1 });
    setSolid(false);
    Composite.add(engine.world, [phone, cord]);
    Object.assign(world, { isSwinging: true, ticks: 0, calmTicks: 0, turns: 0 });
  };

  world.reelIn = () => {
    Composite.remove(engine.world, phone);
    Composite.remove(engine.world, cord);
    world.isSwinging = false;
  };

  /** Moves everything one tick. Returns the characters that were just knocked down. */
  world.step = () => {
    // Letting go on top of somebody should not blast them away, so wait for a gap.
    if (world.isSwinging && !phone.isSolid && !Query.collides(phone, bodiesLeft()).length) setSolid(true);
    Engine.update(engine, STEP);
    world.ticks += 1;

    const knockedDown = characters.filter((c) => !c.isDown && c.body.position.y > SLOT_Y);
    knockedDown.forEach((c) => (c.isDown = true));
    for (const character of characters) {
      if (character.isGone || character.body.position.y < OFF_SCREEN_Y) continue;
      character.isGone = true;
      Composite.remove(engine.world, character.body);
    }

    // Out and back is one swing. Then the cord springs home.
    if (world.isSwinging) {
      if (phone.velocity.x * direction < -0.4) {
        direction = -direction;
        world.turns += 1;
      }
      if (world.turns >= 2 || world.ticks > LONGEST_WAIT - 60) world.reelIn();
    }
    const isMoving = (body) => body.speed > 0.35 || body.angularSpeed > 0.02;
    const isBusy = world.isSwinging || bodiesLeft().some(isMoving);
    world.calmTicks = isBusy ? 0 : world.calmTicks + 1;
    return knockedDown;
  };

  world.left = () => characters.filter((c) => !c.isDown);
  world.isSettled = () => world.calmTicks > 8 || world.ticks > LONGEST_WAIT;
  return world;
}
