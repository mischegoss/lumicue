/*
 * To reach a human you need a code. Each round is one more reason you can't have it yet.
 * Every round plays the same way: clear the shelves, win one number.
 *
 *   title    read aloud by screen readers
 *   says     the excuse. It is the only thing the round says, so make it count.
 *            Up to about 65 letters. Over 46, it takes three rows instead of two.
 *   oddball  what turns up with the paperwork. The drawings are in things.js.
 *   shelves  { x, y, width }     x is the middle of the shelf, y is its top
 *   who      { name, x, on }     name is from on-hold/art/characters
 *            on: which shelf (0 is the first), up: how many characters it is standing on
 *
 * A shelf with nobody on it is somewhere for the cord to fling them (see physics.js).
 *
 * The screen is 400 wide, and bigger y is lower. The cord hangs from 200 across, 198 down.
 * After any change, run: node tools/test-rounds.cjs
 */
// Never put a high and a low shelf on the same side. The low one gets pinned under the high one and cannot fall.
const HIGH_LEFT = { x: 112, y: 350, width: 70 };
const HIGH_RIGHT = { x: 288, y: 350, width: 70 };
const LOW_LEFT = { x: 84, y: 420, width: 70 };
const LOW_RIGHT = { x: 316, y: 420, width: 70 };
const MIDDLE = { x: 200, y: 372, width: 70 }; // right in the way of the cord

export const ROUNDS = [
  {
    title: 'The runaround',
    says: '“For service, unlock your code!”',
    oddball: 'duck',
    shelves: [{ x: 200, y: 490, width: 84 }, MIDDLE, LOW_RIGHT, HIGH_LEFT],
    who: [
      { name: 'keypad', x: 200, on: 0 },
      { name: 'phone', x: 200, on: 1 },
      { name: 'laptop', x: 316, on: 2 },
    ],
  },
  {
    title: 'The old email',
    says: '“Code sent to old, random email!”',
    oddball: 'sock',
    shelves: [{ x: 200, y: 500, width: 146 }, HIGH_RIGHT, LOW_LEFT],
    who: [
      { name: 'flipPhone', x: 165, on: 0 },
      { name: 'laptop', x: 235, on: 0 },
      { name: 'envelope', x: 288, on: 1 },
      { name: 'smartphone', x: 84, on: 2 },
    ],
  },
  {
    title: 'The expired code',
    says: '“The code expired after 1 minute!”',
    oddball: 'toast',
    shelves: [{ x: 200, y: 500, width: 110 }, LOW_RIGHT, HIGH_LEFT],
    who: [
      { name: 'calendar', x: 200, on: 0 },
      { name: 'alarmClock', x: 200, on: 0, up: 1 },
      { name: 'smartphone', x: 316, on: 1 },
      { name: 'envelope', x: 316, on: 1, up: 1 },
      { name: 'mug', x: 112, on: 2 },
    ],
  },
  {
    title: 'The security question',
    says: '“Enter your obscure security question fact you’ll never remember!”',
    oddball: 'cat',
    shelves: [{ x: 200, y: 500, width: 146 }, LOW_RIGHT, HIGH_LEFT, MIDDLE],
    who: [
      { name: 'stickyNote', x: 165, on: 0 },
      { name: 'notebook', x: 235, on: 0 },
      { name: 'laptop', x: 316, on: 1 },
      { name: 'padlock', x: 112, on: 2 },
      { name: 'smartphone', x: 200, on: 3 },
    ],
  },
  {
    title: 'The robot test',
    says: '“Now prove you’re not a robot!”',
    oddball: 'banana',
    shelves: [{ x: 200, y: 500, width: 146 }, HIGH_RIGHT, LOW_LEFT],
    who: [
      { name: 'trafficLight', x: 169, on: 0 },
      { name: 'trafficLight', x: 231, on: 0 },
      { name: 'robot', x: 200, on: 0, up: 1 },
      { name: 'laptop', x: 288, on: 1 },
      { name: 'clipboard', x: 84, on: 2 },
      { name: 'smartphone', x: 84, on: 2, up: 1 },
    ],
  },
];

/**
 * The big finish. Your code is in the dial of a giant rotary phone (see dial.js), and the bad guys
 * are on top of it, crying. The shelf holds them up. Nobody sees it.
 */
export const FINALE = {
  isFinale: true,
  title: 'Your code',
  says: 'Dial that code!',
  shelves: [{ x: 200, y: 340, width: 356 }],
  who: [
    { name: 'keypad', x: 70, on: 0 },
    { name: 'trafficLight', x: 135, on: 0 },
    { name: 'robot', x: 200, on: 0 },
    { name: 'flipPhone', x: 265, on: 0 },
    { name: 'padlock', x: 330, on: 0 },
  ],
};
