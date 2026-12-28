/*
 * Decides everything random about a game before it starts:
 * which cards, which surprises, and who answers at the end.
 */
import { SURPRISES } from './content/surprises.js';
import { ENDINGS, HUMANS } from './content/humans.js';
import { dealHand } from './deck.js';
import { pickOne, randomWhole, shuffled } from './helpers.js';

export const STARTING_MINUTES = 47;
const SHORTEST_GAME = 4;
const LONGEST_GAME = 7;

export function planGame(unseen) {
  const length = randomWhole(SHORTEST_GAME, LONGEST_GAME);
  const { hand, unseen: stillUnseen } = dealHand(length, unseen);
  const plan = {
    cards: hand,
    // The last card has no surprise, because that is when the human picks up.
    surprises: pickSurprises(length - 1),
    minutes: STARTING_MINUTES,
    human: pickOne(HUMANS).name,
    ending: pickOne(ENDINGS),
  };
  return { plan, unseen: stillUnseen };
}

function pickSurprises(howMany) {
  let picks;
  do {
    picks = shuffled(Object.keys(SURPRISES))
      .slice(0, howMany)
      .map((kind) => ({ kind, ...pickOne(SURPRISES[kind]) }));
  } while (!isGoodMix(picks));
  return picks;
}

/** Shows early on that time can go up or down, and never runs out of minutes before the end. */
function isGoodMix(picks) {
  const [first, second] = picks;
  const oneUpOneDown = first.minutes * second.minutes < 0;
  const snailComesLater = first.kind !== 'snail' && second.kind !== 'snail';
  let minutes = STARTING_MINUTES;
  const neverTooLow = picks.every((pick) => (minutes += pick.minutes) > 4);
  return oneUpOneDown && snailComesLater && neverTooLow;
}
