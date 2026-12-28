/* The shelf at the bottom that fills up with prizes, and the moment you win one. */
import { randomBetween } from '../on-hold/helpers.js';
import { page } from '../on-hold/page.js';
import { PRIZES } from './prizes.js';

const CONFETTI_COLORS = ['#FFE14D', '#FF7FA8', '#7BE3A0', '#8FD8FF', '#fff', '#FF8A1F'];

/** Draws the shelf. "won" is a list of prize names, with null for a round that was skipped. */
export function drawPrizes(won, howMany) {
  page.prizes.innerHTML = Array.from({ length: howMany }, (_, i) =>
    won[i] ? `<div class="has-prize">${PRIZES[won[i]].art}</div>` : '<div>?</div>',
  ).join('');
}

/** The prize pops up big. Once you have had a look, it flies to its place on the shelf. */
export async function givePrize(name, position, { x, y, size }) {
  throwConfetti(x, y);
  const element = document.createElement('div');
  element.id = 'new-prize';
  element.innerHTML = PRIZES[name].art;
  Object.assign(element.style, {
    width: `${size}px`,
    height: `${size}px`,
    left: `${x - size / 2}px`,
    top: `${y - size / 2}px`,
  });
  page.effects.append(element);
  await element.animate(
    [
      { transform: 'scale(0) rotate(-40deg)' },
      { transform: 'scale(1.2) rotate(8deg)', offset: 0.6 },
      { transform: 'none' },
    ],
    { duration: 520, easing: 'ease-out' },
  ).finished;
  await new Promise((done) => setTimeout(done, 1300));

  const place = page.prizes.children[position];
  if (!element.isConnected || !place) return;
  const spot = place.getBoundingClientRect();
  const moveX = spot.left + spot.width / 2 - x;
  const moveY = spot.top + spot.height / 2 - y;
  await element.animate([{ transform: 'none' }, { transform: `translate(${moveX}px,${moveY}px) scale(${(spot.width * 0.8) / size})` }], {
    duration: 420,
    easing: 'ease-in',
    fill: 'forwards',
  }).finished;
  if (!element.isConnected) return;
  element.remove();
  place.className = 'has-prize';
  place.innerHTML = PRIZES[name].art;
}

function throwConfetti(x, y) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 45; i++) {
    const element = document.createElement('div');
    element.className = 'confetti';
    element.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    page.effects.append(element);
    const across = randomBetween(-1, 1) * innerWidth * 0.55;
    element.animate(
      [
        { transform: `translate(${x}px,${y}px)`, easing: 'cubic-bezier(.1,.8,.4,1)' },
        { transform: `translate(${x + across * 0.7}px,${y - randomBetween(40, 230)}px) rotate(300deg)`, offset: 0.4, easing: 'ease-in' },
        { transform: `translate(${x + across}px,${innerHeight + 30}px) rotate(900deg)` },
      ],
      { duration: randomBetween(1200, 2000), fill: 'both' },
    ).onfinish = () => element.remove();
  }
}
