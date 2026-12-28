/* The passcode at the bottom, and the moment you win a number: that many ducks (or cats, or toast) jump out. */
import { pickOne, randomWhole } from '../on-hold/helpers.js';
import { page } from '../on-hold/page.js';
import { THINGS } from './things.js';

const wait = (time) => new Promise((done) => setTimeout(done, time));
const isCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Picks a number from 1 to 9 and something to count, without repeating anything already in "won". */
export function pickNumber(won) {
  const used = won.map(({ thing }) => thing);
  return { digit: randomWhole(1, 9), thing: pickOne(Object.keys(THINGS).filter((name) => !used.includes(name))) };
}

export const describe = ({ digit, thing }) =>
  digit === 1 ? THINGS[thing].one : THINGS[thing].many.replaceAll('{n}', digit);

/** Draws the boxes. "won" is a list of { digit, thing }. */
export function drawCode(won, howMany) {
  page.code.className = '';
  page.code.innerHTML = Array.from({ length: howMany }, (_, i) =>
    won[i] ? `<div class="has-number">${won[i].digit}</div>` : '<div></div>',
  ).join('');
}

/**
 * They jump out from behind the code boxes one at a time, while a big number counts them.
 * Then the number flies to its box.
 *   place(x, y)  turns a spot in the game into a spot on the screen
 *   scale        how much the picture is zoomed
 */
export async function countOut({ digit, thing }, position, { place, scale }) {
  const number = document.createElement('div');
  number.id = 'big-number';
  number.style.fontSize = `${104 * scale}px`;
  const middle = place(200, 180);
  Object.assign(number.style, { left: `${middle.x}px`, top: `${middle.y}px` });
  page.effects.append(number);
  const isGone = () => !number.isConnected;

  const size = 88 * scale;
  const start = place(200, 610);
  const crowd = [];
  for (const [i, spot] of spotsFor(digit).entries()) {
    if (isGone()) return;
    const element = document.createElement('div');
    element.className = 'thing';
    element.innerHTML = THINGS[thing].art;
    Object.assign(element.style, { width: `${size}px`, height: `${size}px` });
    page.effects.append(element);
    const { x, y } = place(spot.x, spot.y);
    jumpOut(element, start, { x: x - size / 2, y: y - size / 2 }, size, i);
    crowd.push(element);
    number.textContent = i + 1;
    number.animate([{ transform: 'translate(-50%,-50%) scale(1.35)' }, { transform: 'translate(-50%,-50%)' }], 160);
    await wait(210);
  }
  await wait(1500);
  const box = page.code.children[position];
  if (isGone() || !box) return;

  crowd.forEach((element) => {
    const { x, y } = element.getBoundingClientRect();
    const spin = randomWhole(-60, 60);
    element.animate(
      [
        { transform: `translate(${x}px,${y}px)` },
        { transform: `translate(${x}px,${y - 30 * scale}px)`, offset: 0.25, easing: 'ease-in' },
        { transform: `translate(${x}px,${innerHeight + size}px) rotate(${isCalm() ? 0 : spin}deg)` },
      ],
      { duration: 620, delay: randomWhole(0, 140), fill: 'both' },
    );
  });
  const target = box.getBoundingClientRect();
  const moveX = target.left + target.width / 2 - middle.x;
  const moveY = target.top + target.height / 2 - middle.y;
  await number.animate(
    [
      { transform: 'translate(-50%,-50%)' },
      { transform: `translate(calc(-50% + ${moveX}px),calc(-50% + ${moveY}px)) scale(.42)` },
    ],
    { duration: 520, easing: 'ease-in', fill: 'forwards' },
  ).finished;
  if (isGone()) return;
  page.effects.textContent = '';
  box.className = 'has-number';
  box.textContent = digit;
}

/** Rows of up to three, centered. */
function spotsFor(count) {
  const rows = Math.ceil(count / 3);
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / 3);
    const inRow = row < rows - 1 ? 3 : count - row * 3;
    return { x: 200 + ((i % 3) - (inRow - 1) / 2) * 104, y: 405 + (row - (rows - 1) / 2) * 98 };
  });
}

function jumpOut(element, start, end, size, i) {
  if (isCalm()) {
    element.style.transform = `translate(${end.x}px,${end.y}px)`;
    return;
  }
  element.animate(
    [
      { transform: `translate(${start.x - size / 2}px,${start.y}px) scale(.3)`, easing: 'cubic-bezier(.1,.7,.4,1)' },
      { transform: `translate(${end.x}px,${end.y - size * 0.55}px) rotate(${i % 2 ? 16 : -16}deg)`, offset: 0.55, easing: 'ease-in' },
      { transform: `translate(${end.x}px,${end.y + 5}px) scale(1.1,.88)`, offset: 0.85 },
      { transform: `translate(${end.x}px,${end.y}px)` },
    ],
    { duration: 520, fill: 'both' },
  );
}

/** All five numbers are in. The phone line takes one last swipe at you. */
export async function checkCode(say) {
  page.code.className = 'is-checking';
  say('Checking your code…');
  await wait(1500);
  page.code.className = 'is-wrong';
  say('This code has expired!');
  await wait(1500);
  page.code.className = 'is-right';
  say('Kidding! You’re in!');
  await wait(1200);
}
