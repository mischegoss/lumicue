/* The words at the top of the screen. */
import { replayClass } from './helpers.js';
import { page } from './page.js';

export function showMessage(text) {
  page.message.classList.remove('shouted');
  page.message.textContent = text;
}

export function shoutMessage(text) {
  page.message.textContent = text;
  replayClass(page.message, 'shouted');
}

/** Says something to people using a screen reader. */
export function announce(text) {
  page.announcer.textContent = text;
}
