/*
 * The five rounds of a call. Clear the shelves to win a number for your passcode.
 *
 *   title    read aloud by screen readers
 *   says     the first words on the screen
 *   beaten   what it says when everybody is down
 *   shelves  { x, y, width }     x is the middle of the shelf, y is its top
 *   who      { name, x, on }     name is from on-hold/art/characters
 *            on: which shelf (0 is the first), up: how many characters it is standing on
 *            yelp: what it shouts on the way down
 *
 * The screen is 400 wide, and bigger y is lower. The cord hangs from 200 across, 198 down.
 * After any change, run: node tools/test-rounds.cjs
 */
export const TRIES = 3;

const LEFT = { x: 92, y: 340, width: 70 };
const RIGHT = { x: 308, y: 340, width: 70 };

export const ROUNDS = [
  {
    title: 'The menu',
    says: '“Our menu has changed!” Swing at it!',
    beaten: 'No more menu!',
    shelves: [{ x: 200, y: 460, width: 146 }, LEFT],
    who: [
      { name: 'keypad', x: 165, on: 0, yelp: 'Press 9! Niiine!' },
      { name: 'laptop', x: 235, on: 0, yelp: 'Try our websiiite!' },
      { name: 'robot', x: 92, on: 1, yelp: 'I didn’t catch thaaat!' },
    ],
  },
  {
    title: 'The hold music',
    says: '“Please enjoy this flute solo!”',
    beaten: 'Listen. No flute!',
    shelves: [{ x: 200, y: 460, width: 146 }, RIGHT, LEFT],
    who: [
      { name: 'boombox', x: 165, on: 0, yelp: 'One more flute solooo!' },
      { name: 'alarmClock', x: 235, on: 0, yelp: 'Any hour nowww!' },
      { name: 'headset', x: 308, on: 1, yelp: 'Please hoooold!' },
      { name: 'phone', x: 92, on: 2, yelp: 'Stay on the liiine!' },
    ],
  },
  {
    title: 'The lunch break',
    says: '“All our people are at lunch!”',
    beaten: 'Lunch is over!',
    shelves: [{ x: 200, y: 470, width: 84 }, RIGHT, LEFT],
    who: [
      { name: 'clipboard', x: 200, on: 0, yelp: 'Just forty more questionnns!' },
      { name: 'mug', x: 200, on: 0, up: 1, yelp: 'But I’m on breaaak!' },
      { name: 'calendar', x: 308, on: 1, yelp: 'Call back Tuuuesday!' },
      { name: 'alarmClock', x: 92, on: 2, yelp: 'We close at noooon!' },
    ],
  },
  {
    title: 'The transfer',
    says: '“Let me transfer you! And again!”',
    beaten: 'Nobody left to transfer you!',
    shelves: [{ x: 200, y: 470, width: 212 }, RIGHT, LEFT],
    who: [
      { name: 'phone', x: 130, on: 0, yelp: 'Transferring youuu!' },
      { name: 'fax', x: 200, on: 0, yelp: 'Just fax it to meee!' },
      { name: 'headset', x: 270, on: 0, yelp: 'Wrong departmennnt!' },
      { name: 'padlock', x: 308, on: 1, yelp: 'What’s your passworrrd?' },
      { name: 'envelope', x: 92, on: 2, yelp: 'It’s in the maaail!' },
    ],
  },
  {
    title: 'The supervisor',
    says: '“Fine. I’ll get my supervisor!”',
    beaten: 'Wait. Did somebody pick up?',
    shelves: [{ x: 200, y: 470, width: 126 }, RIGHT, LEFT],
    who: [
      { name: 'paperStack', x: 168, on: 0, yelp: 'You missed page sixxx!' },
      { name: 'clipboard', x: 232, on: 0, yelp: 'Start from the beginninnng!' },
      { name: 'insuranceBoss', x: 200, on: 0, up: 1, yelp: 'Do you know who I aaam?' },
      { name: 'laptop', x: 308, on: 1, yelp: 'The system is dowwwn!' },
      { name: 'stamp', x: 92, on: 2, yelp: 'Not approooved!' },
    ],
  },
];
