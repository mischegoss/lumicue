/* The words at the top of the screen. */
import { page } from './page.js';

export function showMessage(text) {
  page.message.textContent = text;
}

/** Says something to people using a screen reader. */
export function announce(text) {
  page.announcer.textContent = text;
}
