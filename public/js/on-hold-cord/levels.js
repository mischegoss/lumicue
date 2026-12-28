/*
 * The calls. Clear the shelf, and the bill goes in the shredder.
 *
 *   title    read aloud by screen readers
 *   says     the first words on the screen
 *   beaten   what it says when everybody is down
 *   bill     what is on the bill that gets shredded. Keep it under about 32 letters.
 *   par      win in this many swings to get all 3 stars
 *   shelves  { x, y, width }     x is the middle of the shelf, y is its top
 *   who      { name, x, on }     name is from on-hold/art/characters
 *            on: which shelf (0 is the first), up: how many characters it is standing on
 *            yelp: what it shouts on the way down
 *
 * The screen is 400 wide, and bigger y is lower. The cord hangs from 200 across, 198 down.
 * After any change, run: node tools/test-calls.cjs
 */
export const TRIES = 3;

export const LEVELS = [
  // One target. Learn to swing.
  {
    title: 'The menu',
    par: 1,
    says: '“Your wait is about 2 minutes!” Swing at that!',
    beaten: 'Zero! You pressed zero!',
    bill: 'Fee for holding: $40!',
    shelves: [{ x: 200, y: 440, width: 96 }],
    who: [{ name: 'keypad', x: 200, on: 0, yelp: 'Our menu has chaaanged!' }],
  },

  // A pile. The top one takes a shorter cord, or a lucky tumble.
  {
    title: 'The hold music',
    par: 2,
    says: '“Please enjoy this flute solo. Again!”',
    beaten: 'It stopped! Nobody breathe!',
    bill: 'Flute solo, 2 hours: $60!',
    shelves: [
      { x: 200, y: 460, width: 146 },
      { x: 92, y: 340, width: 70 },
    ],
    who: [
      { name: 'boombox', x: 165, on: 0, yelp: 'One more flute solooo!' },
      { name: 'alarmClock', x: 235, on: 0, yelp: 'Just one more minuuute!' },
      { name: 'robot', x: 92, on: 1, yelp: 'Stay on the liiine!' },
    ],
  },

  // Three heights and both sides. Every swing has to count.
  {
    title: 'The transfer',
    par: 2,
    says: '“Let me transfer you. To hold!”',
    beaten: 'Wait. Is that… breathing?',
    bill: 'Fee for hanging up on you: $25!',
    shelves: [
      { x: 200, y: 470, width: 84 },
      { x: 308, y: 340, width: 70 },
      { x: 92, y: 340, width: 70 },
    ],
    who: [
      { name: 'phone', x: 200, on: 0, yelp: 'Transferring meee!' },
      { name: 'calendar', x: 200, on: 0, up: 1, yelp: 'We’ll call you baaack!' },
      { name: 'headset', x: 308, on: 1, yelp: 'Please hoooold!' },
      { name: 'mug', x: 92, on: 2, yelp: 'But I’m at luuunch!' },
    ],
  },
];
