/*
 * The "Need help in real life?" section. People can hide it until their next visit.
 * Any link to it, like the one in "What is LumiCue?", brings it back.
 */
const HIDE_SECTION_KEY = 'lumicue.hide-help-section';
const HIDE_GAME_LINK_KEY = 'lumicue.hide-help'; // the game reads this one. See js/on-hold-cord/ending.js

const section = document.getElementById('real-help');
const isLinkedTo = () => location.hash === '#real-help';

export function startRealHelp() {
  if (isLinkedTo()) show();
  else section.hidden = wasHidden();

  document.getElementById('hide-real-help').addEventListener('click', hide);
  // Show it before the browser scrolls there
  document.querySelectorAll('a[href="#real-help"]').forEach((link) => link.addEventListener('click', show));
  addEventListener('hashchange', () => {
    if (!isLinkedTo() || !section.hidden) return;
    show();
    section.scrollIntoView();
  });
}

/** Hides the section, and the link at the end of the game that leads to it. */
function hide() {
  section.hidden = true;
  try {
    // The browser forgets these when the tab closes, so they last for one visit
    sessionStorage.setItem(HIDE_SECTION_KEY, 'yes');
    sessionStorage.setItem(HIDE_GAME_LINK_KEY, 'yes');
  } catch {
    // Saving is blocked. It stays hidden until the page is loaded again.
  }
  // Forget that we were sent here, so the same link works a second time
  if (isLinkedTo()) history.replaceState(null, '', location.pathname + location.search);
  document.getElementById('signup-title').focus({ preventScroll: true });
}

function show() {
  section.hidden = false;
  try {
    sessionStorage.removeItem(HIDE_SECTION_KEY);
  } catch {
    // Nothing was saved, so there is nothing to forget
  }
}

function wasHidden() {
  try {
    return sessionStorage.getItem(HIDE_SECTION_KEY) === 'yes';
  } catch {
    return false;
  }
}
