/* The happy ending: a real human picks up, and the shredded characters peek out to say hi. */
import { drawHuman } from './art/human.js';
import { INK } from './art/parts.js';
import { HUMANS } from './content/humans.js';
import { game } from './game-state.js';
import { announce, showMessage } from './hold-time.js';
import { layout } from './layout.js';
import { page } from './page.js';

export const isShowingEnding = () => page.stage.classList.contains('is-over');

export function showEnding() {
  const { cards, human, ending } = game.plan;
  showMessage('');
  page.cardArea.textContent = '';
  page.endingTitle.textContent = 'A REAL HUMAN!';
  page.endingText.textContent = ending.replaceAll('{name}', human).replace('{shreds}', cards.length);
  page.stage.classList.add('is-over');
  announce(`${page.endingTitle.textContent} ${page.endingText.textContent}`);
  addHuman(HUMANS.find((person) => person.name === human));
  addSurvivors(cards);
}

export function hideEnding() {
  page.stage.classList.remove('is-over');
  document.getElementById('human')?.remove();
  page.shareNote.textContent = '';
}

/** Stands the human behind the shredder, as big as the space under the buttons allows. */
function addHuman(person) {
  const room = layout.slotY - page.moreGames.getBoundingClientRect().bottom - 4;
  const size = Math.min(330, layout.screenWidth * 0.8, Math.max(110, room * 0.98));
  const element = document.createElement('div');
  element.id = 'human';
  element.innerHTML = drawHuman(person);
  Object.assign(element.style, {
    width: `${size}px`,
    height: `${size}px`,
    marginLeft: `${-size / 2}px`,
    top: `${layout.slotY - size + 6}px`,
  });
  page.stage.append(element);
}

/** Nobody got hurt: everyone you shredded peeks out of the noodles. */
function addSurvivors(cards) {
  const spread = Math.min(layout.screenWidth * 0.41, 210);
  const center = (cards.length - 1) / 2;
  const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');

  group.innerHTML = cards
    .map(({ body }, i) => {
      const position = (i - center) / 3; // -1 is far left, 1 is far right
      const x = layout.screenWidth / 2 + position * spread;
      const y = Math.max(34, layout.outputHeight * (0.24 + 0.22 * position * position));
      return survivor(x, y, body, i);
    })
    .join('');

  // Tuck them inside the pile, not on top of it.
  const noodles = page.noodles.children;
  page.noodles.insertBefore(group, noodles[Math.floor(noodles.length * 0.72)] ?? null);
}

function survivor(x, y, color, i) {
  const eye = (side) => `
    <circle cx="${x + side * 10}" cy="${y}" r="8.5" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <circle cx="${x + side * 10 + 1}" cy="${y - 2}" r="4" fill="${INK}"/>`;
  return `
    <g class="survivor" style="animation-delay:${0.35 + i * 0.13}s">
      <path d="M${x - 22} ${y + 34}V${y}a22 22 0 0 1 44 0V${y + 34}Z" fill="${color}" stroke="${INK}" stroke-width="4"/>
      <g class="blinking" style="animation-delay:${i * 0.7}s">${eye(-1)}${eye(1)}</g>
      <path d="M${x - 6} ${y + 13}q6 6 12 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    </g>`;
}
