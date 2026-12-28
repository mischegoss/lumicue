/* Puts cards on the table, and controls their faces. */
import { CHARACTERS } from './art/characters/index.js';
import { findCard } from './deck.js';
import { game } from './game-state.js';
import { announce } from './hold-time.js';
import { layout } from './layout.js';
import { page } from './page.js';

const BLANK_COLORS = ['#8FD8FF', '#FFC27A', '#C9A9FF', '#7BE3A0', '#FF9BC2'];
const CARDS_WAITING_BEHIND = 3;

/** Moves a card or strip. "turn" is in degrees. */
export function place(element, x, y, turn) {
  element.style.transform = `translate(${x}px,${y}px) rotate(${turn}deg)`;
}

/** Points the eyes. */
export function lookToward(x, y, element = game.card?.element) {
  element?.style.setProperty('--look-x', `${x}px`);
  element?.style.setProperty('--look-y', `${y}px`);
}

/** Switches between the smug face and the "uh-oh" face. */
export function setWorried(isWorried) {
  game.card?.element.classList.toggle('is-worried', isWorried);
}

/** Deals the current card, with a few blank ones waiting behind it. */
export function dealCard() {
  page.cardArea.textContent = '';
  game.card = null;
  if (game.turn >= game.plan.cards.length) return;

  for (let behind = CARDS_WAITING_BEHIND; behind > 0; behind--) addBlankCard(behind);
  addTopCard(game.plan.cards[game.turn]);
}

function addBlankCard(behind) {
  const element = document.createElement('div');
  element.className = 'card is-blank';
  const next = game.plan.cards[game.turn + behind];
  element.style.background = next ? next.background : BLANK_COLORS[(game.turn + behind) % BLANK_COLORS.length];
  const sideways = behind % 2 ? 2 : -2;
  const turn = [0, 2.6, -2.2, 3.4][behind];
  place(element, layout.cardX + sideways, layout.cardY + behind * 2, turn);
  page.cardArea.append(element);
}

function addTopCard({ says, background, body }) {
  const content = findCard(says);
  const element = document.createElement('div');
  element.className = 'card is-top is-waiting is-popping-up';
  element.style.background = background;
  element.innerHTML = `
    <svg viewBox="0 0 200 190" aria-hidden="true">${CHARACTERS[content.character].draw(body)}</svg>
    <p>${says}</p>`;

  game.card = { element, content, x: layout.cardX, y: layout.cardY, turn: 0 };
  place(element, layout.cardX, layout.cardY, 0);
  page.cardArea.append(element);
  lookToward(0, 0);
  announce(says);
}
