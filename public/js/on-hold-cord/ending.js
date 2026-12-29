/* The happy ending: a real human picks up, behind a heap of paperwork. */
import { drawHuman } from '../on-hold/art/human.js';
import { HUMANS } from '../on-hold/content/humans.js';
import { pickOne } from '../on-hold/helpers.js';
import { announce, showMessage } from '../on-hold/messages.js';
import { page } from '../on-hold/page.js';
import { ENDING } from './hold-lines.js';

const HIDE_HELP_KEY = 'lumicue.hide-help';
let isHelpHidden = false;

export const isShowingEnding = () => page.stage.classList.contains('is-over');

export function showEnding() {
  const human = pickOne(HUMANS);
  showMessage('');
  page.endingTitle.textContent = 'A REAL HUMAN!';
  page.endingText.textContent = ENDING.replaceAll('{name}', human.name);
  isHelpHidden ||= wasHelpHidden(); // the home page can hide it too
  page.helpRow.hidden = isHelpHidden;
  page.stage.classList.add('is-over');
  announce(`${page.endingTitle.textContent} ${page.endingText.textContent}`);
  addHuman(human);
}

export function hideEnding() {
  page.stage.classList.remove('is-over');
  document.getElementById('human')?.remove();
  page.shareNote.textContent = '';
}

/** Puts the help link away until the next visit. The list itself, help.html, is always there. */
export function hideHelp() {
  isHelpHidden = true;
  try {
    // The browser forgets this when the tab closes, so it lasts for one visit
    sessionStorage.setItem(HIDE_HELP_KEY, 'yes');
  } catch {
    // Saving is blocked. It stays hidden until the page is loaded again.
  }
  page.helpRow.hidden = true;
  page.playAgain.focus({ preventScroll: true, focusVisible: false });
  announce('The help link is hidden for this visit.');
}

function wasHelpHidden() {
  try {
    return sessionStorage.getItem(HIDE_HELP_KEY) === 'yes';
  } catch {
    return false;
  }
}

/** Stands the human behind the heap, as big as the space under the buttons allows. */
function addHuman(human) {
  const codeTop = parseFloat(page.code.style.top);
  const lowestLink = isHelpHidden ? page.moreGames : page.helpRow;
  const room = codeTop - lowestLink.getBoundingClientRect().bottom - 4;
  const size = Math.min(330, innerWidth * 0.8, Math.max(100, room));
  const element = document.createElement('div');
  element.id = 'human';
  element.innerHTML = drawHuman(human);
  Object.assign(element.style, {
    width: `${size}px`,
    height: `${size}px`,
    marginLeft: `${-size / 2}px`,
    top: `${codeTop - size + 6}px`,
  });
  page.stage.append(element);
}
