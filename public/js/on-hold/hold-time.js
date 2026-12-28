/* The hold-time clock and the words above the card. */
import { clamp, replayClass } from './helpers.js';
import { page } from './page.js';

/** 47 becomes "47 min". 95 becomes "1 hr 35 min". */
export function formatMinutes(total) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (!hours) return `${minutes} min`;
  return minutes ? `${hours} hr ${minutes} min` : `${hours} hr`;
}

export function showMinutes(total) {
  page.clock.className = '';
  page.minutes.textContent = formatMinutes(total);
}

/** Spins the clock from one time to another. */
export function rollMinutes(from, to) {
  const startedAt = performance.now();
  page.clock.className = '';
  replayClass(page.clock, to > from ? 'went-up' : 'went-down');

  function step(now) {
    const progress = clamp((now - startedAt) / 650, 0, 1);
    page.minutes.textContent = formatMinutes(Math.round(from + (to - from) * progress));
    if (progress < 1) requestAnimationFrame(step);
  }
  step(startedAt);
}

/** The big "+15 min" that jumps out at you. */
export function flashTimeChange(text, isBadNews) {
  page.timeChange.textContent = text;
  page.timeChange.className = isBadNews ? 'bad-news' : 'good-news';
  page.timeChange.animate(
    [
      { transform: 'translateY(60px) scale(.2)', opacity: 0 },
      { transform: 'scale(1.15) rotate(-5deg)', opacity: 1, offset: 0.22 },
      { transform: 'scale(1) rotate(-4deg)', opacity: 1, offset: 0.8 },
      { transform: 'translateY(-30px) scale(.9)', opacity: 0 },
    ],
    1500,
  );
}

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
