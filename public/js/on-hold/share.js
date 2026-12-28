/* The "Send to a friend" button. */
import { game } from './game-state.js';
import { page } from './page.js';

const GAME_URL = 'https://mylumicue.com/on-hold';

export async function shareResult() {
  const text = `I got A REAL HUMAN in ${game.plan.cards.length} shreds. How long will you be on hold?`;

  // Phones have a built-in share menu. Use it if we can.
  if (navigator.share) {
    try {
      await navigator.share({ title: 'On Hold? Shred It!', text, url: GAME_URL });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return; // they closed the menu, and that is fine
    }
  }

  try {
    await navigator.clipboard.writeText(`${text} ${GAME_URL}`);
    page.shareNote.textContent = 'Link copied. Paste it to a friend!';
  } catch {
    page.shareNote.textContent = GAME_URL;
  }
}
