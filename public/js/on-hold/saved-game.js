/*
 * Remembers the game on this device, so a phone call does not lose your place.
 * Nothing here is ever sent anywhere.
 */
import { CHARACTERS } from './art/characters/index.js';
import { CARDS } from './content/cards.js';
import { HUMANS } from './content/humans.js';
import { SURPRISES } from './content/surprises.js';
import { findCard } from './deck.js';

const KEY = 'lumicue.on-hold';

export function saveGame({ plan, turn, unseen }) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ plan, turn, unseen }));
  } catch {
    // Private browsing can block saving. The game still works without it.
  }
}

/** Returns { plan, turn, unseen }. "plan" is null when there is no game to pick back up. */
export function loadGame() {
  const allCards = CARDS.map((card) => card.says);
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    const unseen = Array.isArray(saved.unseen) ? saved.unseen : allCards;
    return isUsable(saved) ? { ...saved, unseen } : { plan: null, turn: 0, unseen };
  } catch {
    return { plan: null, turn: 0, unseen: allCards };
  }
}

/** An old save can mention a card we have since changed. If so, start over. */
function isUsable({ plan, turn }) {
  return Boolean(
    plan &&
    turn > 0 &&
    turn < plan.cards.length &&
    plan.cards.every((card) => CHARACTERS[findCard(card.says)?.character]) &&
    plan.surprises.every((surprise) => SURPRISES[surprise.kind]) &&
    HUMANS.some((human) => human.name === plan.human),
  );
}
