/* The happy ending: a real human picks up, right behind your prizes. */
import { drawHuman } from '../on-hold/art/human.js';
import { HUMANS } from '../on-hold/content/humans.js';
import { pickOne } from '../on-hold/helpers.js';
import { announce, formatMinutes, showMessage } from '../on-hold/hold-time.js';
import { page } from '../on-hold/page.js';
import { ENDING } from './hold-lines.js';

export const isShowingEnding = () => page.stage.classList.contains('is-over');

export function showEnding(minutes) {
  const human = pickOne(HUMANS);
  showMessage('');
  page.endingTitle.textContent = 'A REAL HUMAN!';
  page.endingText.textContent = ENDING.replace('{time}', formatMinutes(minutes)).replaceAll('{name}', human.name);
  page.stage.classList.add('is-over');
  announce(`${page.endingTitle.textContent} ${page.endingText.textContent}`);
  addHuman(human);
}

export function hideEnding() {
  page.stage.classList.remove('is-over');
  document.getElementById('human')?.remove();
  page.shareNote.textContent = '';
}

/** Stands the human behind the prize shelf, as big as the space under the buttons allows. */
function addHuman(human) {
  const shelfTop = page.prizes.offsetTop;
  const room = shelfTop - page.moreGames.getBoundingClientRect().bottom - 4;
  const size = Math.min(330, innerWidth * 0.8, Math.max(100, room));
  const element = document.createElement('div');
  element.id = 'human';
  element.innerHTML = drawHuman(human);
  Object.assign(element.style, {
    width: `${size}px`,
    height: `${size}px`,
    marginLeft: `${-size / 2}px`,
    top: `${shelfTop - size + 6}px`,
  });
  page.stage.append(element);
}
