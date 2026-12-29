/*
 * The "Need help in real life?" section, which points to help.html.
 * People can hide it until their next visit. The list itself is always there.
 */
const HIDE_SECTION_KEY = 'lumicue.hide-help-section';
const HIDE_GAME_LINK_KEY = 'lumicue.hide-help'; // the game reads this one. See js/on-hold-cord/ending.js

const section = document.getElementById('real-help');

export function startRealHelp() {
  section.hidden = wasHidden();
  document.getElementById('hide-real-help').addEventListener('click', hide);
}

/** Hides the section, and the help link at the end of the game. */
function hide() {
  section.hidden = true;
  try {
    // The browser forgets these when the tab closes, so they last for one visit
    sessionStorage.setItem(HIDE_SECTION_KEY, 'yes');
    sessionStorage.setItem(HIDE_GAME_LINK_KEY, 'yes');
  } catch {
    // Saving is blocked. It stays hidden until the page is loaded again.
  }
  document.getElementById('signup-title').focus({ preventScroll: true });
}

function wasHidden() {
  try {
    return sessionStorage.getItem(HIDE_SECTION_KEY) === 'yes';
  } catch {
    return false;
  }
}
