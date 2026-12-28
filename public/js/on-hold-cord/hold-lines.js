/*
 * What the game says after a swing, and at the very end. Edit these freely.
 * The opening line for each round is in rounds.js.
 * House rule: silly, not mean. We tease the phone line, never the person who works there.
 * Keep each one under about 45 letters. Leave actual times out, so they never argue with the clock.
 */

/** Advice after a swing that hits nobody. */
export const MISSES = {
  tooShort: 'Too high! Pull down for more cord!',
  tooLong: 'Too low! Use less cord!',
  wrongSide: 'So close! Pull from the other side!',
  tooWeak: 'Too gentle! Pull way out to the side!',
};

/** The phone caught on a shelf. */
export const STUCK = 'It’s stuck! Come ooon!';

/** Out of tries. */
export const LOST = 'You got disconnected!';
export const ONE_LEFT = 'Disconnected! Just one left!';

/** The very end. {time} is the final hold time and {name} is the human. */
export const ENDING = 'After {time}, {name} says “Thanks for holding! Can you hold?” No, {name}.';
