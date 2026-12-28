/* The pile of shredded paper that grows at the bottom of the screen. */
import { game } from './game-state.js';
import { clamp, randomBetween, randomWhole } from './helpers.js';
import { layout } from './layout.js';
import { page } from './page.js';

const SVG = 'http://www.w3.org/2000/svg';
const NOODLES_PER_CARD = 30;
const FULL_PILE = 7; // the pile reaches its full height after this many cards

/** Adds one card's worth of noodles. "falling" makes them drop in. */
export function addNoodles(cardNumber, falling) {
  const { background, body } = game.plan.cards[cardNumber];
  const colors = [background, background, body, background, '#fff'];
  const height = layout.outputHeight;
  const pileTop = ((cardNumber + 1) / FULL_PILE) * height * 0.86;
  const pileBottom = (cardNumber / FULL_PILE) * height * 0.6;

  for (let i = 0; i < NOODLES_PER_CARD; i++) {
    const { x, y } = pickSpot(pileTop, pileBottom);
    const noodle = document.createElementNS(SVG, 'path');
    noodle.setAttribute('d', squiggle(x, y));
    noodle.setAttribute('stroke', colors[i % colors.length]);
    noodle.setAttribute('transform', `rotate(${randomBetween(-50, 50)} ${x} ${y})`);

    const group = document.createElementNS(SVG, 'g');
    group.setAttribute('class', 'noodle');
    group.append(noodle);
    page.noodles.append(group);
    if (falling) dropIn(group);
  }
}

/** Mostly near the middle, so the pile looks like a hill. */
function pickSpot(pileTop, pileBottom) {
  const middle = layout.screenWidth / 2;
  const spread = (randomBetween(-1, 1) + randomBetween(-1, 1)) / 2;
  const x = middle + spread * Math.min(layout.screenWidth * 0.62, 330);
  const hill = 1 - ((x - middle) / Math.min(layout.screenWidth * 0.6, 320)) ** 2;
  const depth = randomBetween(pileBottom * 0.4, Math.max(12, pileTop)) * clamp(hill, 0.12, 1);
  return { x, y: layout.outputHeight - depth + 6 };
}

function squiggle(x, y) {
  const size = randomBetween(9, 15);
  const waves = randomWhole(2, 3);
  let path = `M${x - size * waves} ${y}`;
  for (let i = 0; i < waves * 2; i++) {
    const bend = (i % 2 ? 1 : -1) * randomBetween(12, 20);
    path += `q${size / 2} ${bend} ${size} 0`;
  }
  return path;
}

function dropIn(group) {
  group.animate(
    [
      { transform: `translateY(${-layout.outputHeight - 40}px)` },
      { transform: 'translateY(0)', offset: 0.75 },
      { transform: 'translateY(-7px)', offset: 0.87 },
      { transform: 'none' },
    ],
    { duration: randomBetween(420, 760), delay: randomBetween(0, 140), easing: 'ease-in', fill: 'backwards' },
  );
}
