/* The "Send to a friend" button. */
import { page } from './page.js';

const GAME_URL = 'https://mylumicue.com/on-hold';

export async function shareResult() {
  const text = 'I needed a code to get a code to talk to A REAL HUMAN. So I smashed everything.';

  // Phones have a built-in share menu. Use it if we can.
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Where’s My Code?', text, url: GAME_URL });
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
