/* The code boxes, the paperwork that jumps out when you win a number, and the big explosion at the end. */
import { randomBetween, randomWhole, shuffled } from '../on-hold/helpers.js';
import { page } from '../on-hold/page.js';
import { ODDBALLS, PAPERWORK } from './things.js';

const wait = (time) => new Promise((done) => setTimeout(done, time));
const isCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** At least 2: one piece of paperwork and one oddball. */
export const pickNumber = () => randomWhole(2, 9);

/** Draws the boxes. "won" is a list of numbers. */
export function drawCode(won, howMany) {
  page.code.className = '';
  page.code.innerHTML = Array.from({ length: howMany }, (_, i) =>
    won[i] ? `<div class="has-number">${won[i]}</div>` : '<div></div>',
  ).join('');
}

/**
 * They jump out from behind the code boxes one at a time, while a big number counts them.
 * Then the number flies to its box.
 *   oddball      what turns up with the paperwork. It always comes last.
 *   place(x, y)  turns a spot in the game into a spot on the screen
 *   scale        how much the picture is zoomed
 */
export async function countOut(digit, position, { oddball, place, scale }) {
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
  const crowdArt = [...shuffled(Object.values(PAPERWORK)).slice(0, digit - 1), ODDBALLS[oddball]];
  for (const [i, spot] of spotsFor(digit).entries()) {
    if (isGone()) return;
    const element = addThing(crowdArt[i], size);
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

function addThing(art, size) {
  const element = document.createElement('div');
  element.className = 'thing';
  element.innerHTML = art;
  Object.assign(element.style, { width: `${size}px`, height: `${size}px` });
  page.effects.append(element);
  return element;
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

/** Everything goes off at once, then lands in a heap at the bottom, where the human will stand. */
export async function explode(won, gang, { place, scale }) {
  const from = place(200, 480);
  const fly = (element, size, end, turn) => {
    const peak = { x: from.x + (end.x - from.x) * 1.25 + randomBetween(-70, 70) * scale, y: from.y - randomBetween(60, 330) * scale };
    const at = ({ x, y }, more) => `translate(${x - size / 2}px,${y - size / 2}px) ${more}`;
    if (isCalm()) {
      element.style.transform = at(end, `rotate(${turn}deg)`);
      return;
    }
    element.animate(
      [
        { transform: at(from, 'scale(.2)'), easing: 'cubic-bezier(.1,.8,.4,1)' },
        { transform: at(peak, `rotate(${turn * 5}deg)`), offset: 0.42, easing: 'cubic-bezier(.6,0,.9,.6)' },
        { transform: at({ x: end.x, y: end.y - 14 * scale }, `rotate(${turn}deg)`), offset: 0.86 },
        { transform: at(end, `rotate(${turn}deg)`) },
      ],
      { duration: randomBetween(1150, 1650), fill: 'both' },
    );
  };

  if (!isCalm()) throwConfetti(from, scale);

  const papers = Object.values(PAPERWORK);
  const heap = shuffled([...papers, ...papers, ...papers, ...Object.values(ODDBALLS), ODDBALLS.duck]);
  const size = 84 * scale;
  heap.forEach((art, i) => {
    // Back row first, so the front row lands on top
    const row = Math.floor((i / heap.length) * 3);
    const inRow = heap.length / 3;
    const across = ((i % inRow) + 0.5) / inRow;
    const end = place(8 + across * 384 + randomBetween(-10, 10), 640 + row * 42 + randomBetween(-10, 10));
    fly(addThing(art, size), size, end, randomBetween(-28, 28));
  });

  // The numbers, and everybody who said no, fly off for good. So do some ducks. They're free!
  const flyAway = (element, i, count, grow) => {
    page.effects.append(element);
    const angle = Math.PI * (1.08 + (i / (count - 1)) * 0.84);
    const far = Math.max(innerWidth, innerHeight) * 1.1;
    element.animate(
      [
        { transform: `translate(${from.x}px,${from.y}px) translate(-50%,-50%)` },
        {
          transform: `translate(${from.x + Math.cos(angle) * far}px,${from.y + Math.sin(angle) * far}px) translate(-50%,-50%) scale(${grow}) rotate(${(i - (count - 1) / 2) * 260}deg)`,
        },
      ],
      { duration: randomBetween(1100, 1500), easing: 'cubic-bezier(.15,.6,.5,1)', fill: 'both' },
    ).onfinish = () => element.remove();
  };
  const leaving = shuffled([...gang, ...Array(5).fill(ODDBALLS.duck)]);
  leaving.forEach((art, i) => {
    const element = document.createElement('div');
    element.className = 'thing is-worried';
    element.innerHTML = art;
    Object.assign(element.style, { width: `${76 * scale}px`, height: `${76 * scale}px` });
    flyAway(element, i, leaving.length, 1.7);
  });
  won.forEach((digit, i) => {
    const element = document.createElement('div');
    element.className = 'flying-number';
    element.textContent = digit;
    element.style.fontSize = `${110 * scale}px`;
    flyAway(element, i, won.length, 2.4);
  });
  await wait(2300);
}

/** What is left of the rest of the paperwork. */
function throwConfetti(from, scale) {
  const colors = ['#fff', '#fff', '#FFE14D', '#8FD8FF', '#7BE3A0', '#FF7FA8'];
  for (let i = 0; i < 70; i += 1) {
    const scrap = document.createElement('div');
    scrap.className = 'scrap';
    const size = randomBetween(8, 17) * scale;
    Object.assign(scrap.style, { width: `${size}px`, height: `${size * 0.6}px`, background: colors[i % colors.length] });
    page.effects.append(scrap);
    const x = randomBetween(0, innerWidth);
    const y = randomBetween(0, innerHeight * 0.45);
    const turn = randomBetween(-900, 900);
    scrap.animate(
      [
        { transform: `translate(${from.x}px,${from.y}px)`, easing: 'cubic-bezier(.1,.8,.4,1)' },
        { transform: `translate(${x}px,${y}px) rotate(${turn}deg)`, offset: 0.3, easing: 'ease-in' },
        { transform: `translate(${x + randomBetween(-60, 60)}px,${innerHeight + 30}px) rotate(${turn * 2}deg)` },
      ],
      { duration: randomBetween(2400, 4200), fill: 'both' },
    ).onfinish = () => scrap.remove();
  }
}
