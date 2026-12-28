/*
 * The deck: deals random cards without repeating one until all of them have been seen.
 */
import { CHARACTERS } from './art/characters/index.js';
import { CARDS } from './content/cards.js';
import { pickOne, shuffled } from './helpers.js';

const BACKGROUNDS = ['#FFE14D', '#FF9BC2', '#8FD8FF', '#7BE3A0', '#FF9C87', '#C9A9FF', '#FFC27A', '#A5F0E2'];

/** Cards are saved by what they say, since no two say the same thing. */
export const findCard = (says) => CARDS.find((card) => card.says === says);

/**
 * Picks cards for one game.
 *   unseen  what the player has not seen yet, as a list of "says" lines
 * Returns the hand, plus what is still unseen afterwards.
 * No character turns up twice in the same game.
 */
export function dealHand(howMany, unseen) {
  let pile = shuffled(unseen.map(findCard).filter(Boolean));
  const hand = [];

  while (hand.length < howMany) {
    const isNew = (card) => !hand.some((held) => held.character === card.character);
    let card = pile.find(isNew);
    if (!card) {
      // Nothing left that fits, so shuffle the whole deck back in.
      pile = shuffled(CARDS.filter((c) => !hand.includes(c)));
      card = pile.find(isNew);
    }
    hand.push(card);
    pile = pile.filter((c) => c !== card);
  }
  return { hand: colorIn(hand), unseen: pile.map((card) => card.says) };
}

/** Gives every card a random look. Neighbors never share a background. */
function colorIn(hand) {
  let previous = null;
  return hand.map((card) => {
    const background = pickOne(BACKGROUNDS.filter((color) => color !== previous));
    previous = background;
    return { says: card.says, background, body: pickOne(CHARACTERS[card.character].bodyColors) };
  });
}
