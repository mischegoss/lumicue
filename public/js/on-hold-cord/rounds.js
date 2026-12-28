/*
 * To reach a human you need a code. Each round is one more reason you can't have it yet.
 * Every round plays the same way: clear the shelves, win one number.
 *
 *   title    read aloud by screen readers
 *   says     the excuse, at the start
 *   wins     what it says with your number. {n} is the number.
 *   oddball  what turns up with the paperwork. The drawings are in things.js.
 *   shelves  { x, y, width }     x is the middle of the shelf, y is its top
 *   who      { name, x, on }     name is from on-hold/art/characters
 *            on: which shelf (0 is the first), up: how many characters it is standing on
 *            yelp: what it shouts on the way down
 *
 * The screen is 400 wide, and bigger y is lower. The cord hangs from 200 across, 198 down.
 * After any change, run: node tools/test-rounds.cjs
 */
const LEFT = { x: 92, y: 340, width: 70 };
const RIGHT = { x: 308, y: 340, width: 70 };

export const ROUNDS = [
  {
    title: 'The runaround',
    says: '“To get a code, please enter your code!”',
    wins: '{n}! Fill these out! And the duck!',
    oddball: 'duck',
    shelves: [{ x: 200, y: 460, width: 146 }, LEFT],
    who: [
      { name: 'keypad', x: 165, on: 0, yelp: 'Invalid codeee!' },
      { name: 'laptop', x: 235, on: 0, yelp: 'Please call usss!' },
      { name: 'phone', x: 92, on: 1, yelp: 'Please go onlineee!' },
    ],
  },
  {
    title: 'The old phone',
    says: '“We sent your code to your old phone!”',
    wins: '{n}! We found these! And a sock!',
    oddball: 'sock',
    shelves: [{ x: 200, y: 460, width: 146 }, RIGHT, LEFT],
    who: [
      { name: 'flipPhone', x: 165, on: 0, yelp: 'It’s 2009 in heeere!' },
      { name: 'fax', x: 235, on: 0, yelp: 'Got a faaax?' },
      { name: 'envelope', x: 308, on: 1, yelp: 'Maybe we mailed iiit!' },
      { name: 'smartphone', x: 92, on: 2, yelp: 'I got nothinnng!' },
    ],
  },
  {
    title: 'The expired code',
    says: '“Sorry! Your code has expired!”',
    wins: '{n}! All due yesterday! Even the toast!',
    oddball: 'toast',
    shelves: [{ x: 200, y: 470, width: 84 }, RIGHT, LEFT],
    who: [
      { name: 'calendar', x: 200, on: 0, yelp: 'That was Tuesdaaay!' },
      { name: 'alarmClock', x: 200, on: 0, up: 1, yelp: 'Too sloooow!' },
      { name: 'smartphone', x: 308, on: 1, yelp: 'One percennnt!' },
      { name: 'mug', x: 92, on: 2, yelp: 'I went coooold!' },
    ],
  },
  {
    title: 'The password',
    says: '“Security question! What’s your password?”',
    wins: '{n}! Sign here! Don’t wake the cat!',
    oddball: 'cat',
    shelves: [{ x: 200, y: 470, width: 212 }, RIGHT, LEFT],
    who: [
      { name: 'stickyNote', x: 130, on: 0, yelp: 'I fell behind the desssk!' },
      { name: 'notebook', x: 200, on: 0, yelp: 'It’s in here somewheeere!' },
      { name: 'laptop', x: 270, on: 0, yelp: 'Password123? Reallyyy?' },
      { name: 'padlock', x: 308, on: 1, yelp: 'That’s your OLD one!' },
      { name: 'smartphone', x: 92, on: 2, yelp: 'Try your other thummmb!' },
    ],
  },
  {
    title: 'The robot test',
    says: '“Now prove you’re not a robot!”',
    wins: '{n}! In triplicate! With a banana!',
    oddball: 'banana',
    shelves: [{ x: 200, y: 470, width: 118 }, RIGHT, LEFT],
    who: [
      { name: 'trafficLight', x: 169, on: 0, yelp: 'Click all of meee!' },
      { name: 'trafficLight', x: 231, on: 0, yelp: 'You missed a squaaare!' },
      { name: 'robot', x: 200, on: 0, up: 1, yelp: 'I’M not a robottt!' },
      { name: 'laptop', x: 308, on: 1, yelp: 'Now find the busesss!' },
      { name: 'clipboard', x: 92, on: 2, yelp: 'Initial heeere! And here!' },
    ],
  },
];

const CODE = { width: 340, height: 112 };
const onTheCode = (name, x) => ({ name, x, on: 0, raise: CODE.height });

/**
 * The big finish. Your code, huge, with everybody you smashed standing around it saying no.
 * One hit on any of them and it all goes off.
 */
export const FINALE = {
  isFinale: true,
  title: 'Your code',
  says: 'Your code! At last!',
  taunt: '“Invalid code! Please start over!”',
  dare: 'Oh, SMASH IT!',
  shelves: [
    { x: 200, y: 572, width: 356 },
    { x: 52, y: 322, width: 72 },
    { x: 348, y: 322, width: 72 },
  ],
  who: [
    { name: 'code', x: 200, on: 0, ...CODE },
    onTheCode('keypad', 70),
    onTheCode('trafficLight', 135),
    onTheCode('robot', 200),
    onTheCode('flipPhone', 265),
    onTheCode('padlock', 330),
    { name: 'laptop', x: 52, on: 1 },
    { name: 'alarmClock', x: 348, on: 2 },
  ],
};
