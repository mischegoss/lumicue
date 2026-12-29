/*
 * The very last line, and tips for people using a screen reader. Edit these freely.
 * The one line each round shows is in rounds.js. Everything else is in their faces.
 * House rule: silly, not mean. We tease the phone line, never the person who works there.
 */

/** Read aloud by screen readers after a miss. Everyone else sees a hand showing them a better swing. */
export const MISSES = {
  tooShort: 'Too high. Pull down for more cord.',
  tooLong: 'Too low. Use less cord.',
  wrongSide: 'So close. Pull from the other side.',
  tooWeak: 'Too gentle. Pull way out to the side.',
};

/** Read aloud with the tip above. */
export const SHORTER = 'That put a knot in the cord, so it is shorter now.';

/** Read aloud when the cord wraps around a shelf. */
export const STUCK = 'The cord is all tangled.';

/** Read aloud after four misses in one round, or when the phone cannot reach anybody. */
export const TOO_KNOTTED = 'The cord is too knotted. You can start this round over.';

/** The very end. {name} is the human. */
export const ENDING = '{name} says “Thanks for holding! What’s your code?”';
