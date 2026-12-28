/*
 * Everything the phone line says to you. Edit these freely.
 * House rule: silly, not mean. We tease the phone line, never the person who works there.
 * Keep each one under about 45 letters.
 */

/** Cuts in while you are trying to aim, the way hold messages do. */
export const INTERRUPTIONS = [
  '“Your call is important to us. Ish.”',
  '“You are caller number one million!”',
  '“Still there? So are we! Sort of!”',
  '“Did you know we have a website?”',
  '“Please hold for more holding.”',
  '“All our people are busy. Both of them.”',
  '“Please don’t hang up. We’ll do that.”',
  '“This call may be recorded. And ignored.”',
  '“Higher call volume than usual. As usual.”',
  '“Now back to the flute!”',
];

/** A swing that hits nobody costs you your place in line. */
export const MISSES = {
  tooShort: 'Too high! Pull down for more cord!',
  tooLong: 'Too low! Use less cord!',
  wrongSide: 'So close! Pull from the other side!',
  tooWeak: 'Too gentle! Pull way out to the side!',
};

export const LOST = [
  'Disconnected! You were next, too!',
  'Oops! We lost your call!',
  'Click. Beeeeep. You’re kidding.',
  'They hung up! On YOU!',
];

export const ONE_LEFT = 'Disconnected! With ONE left!';
