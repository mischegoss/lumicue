/*
 * Where's My Code?
 *
 * You are on hold. To reach a human you need a five-number code, and nobody wants to give it to you.
 * There are five rounds, one number each. A round goes like this:
 *   1. The phone line gives you an excuse, and characters sit on shelves.  rounds.js
 *   2. The player pulls the phone back on its cord and lets go.            cord.js
 *   3. It swings out and back, and knocks down who it hits.                physics.js
 *   4. Everybody down? You win a number, and the hold time drops.
 *      If the number is 8, then 8 bits of nonsense jump out.               passcode.js, things.js
 *      Three misses? You've been disconnected. Try again right away.
 * Then the whole code appears, you smash it, everything explodes,
 * and a real human picks up.                                               ending.js
 */
import { CHARACTERS } from '../on-hold/art/characters/index.js';
import { pickOne, replayClass } from '../on-hold/helpers.js';
import {
  announce,
  formatMinutes,
  rollMinutes,
  shoutMessage,
  showMessage,
  showMinutes,
} from '../on-hold/hold-time.js';
import { page } from '../on-hold/page.js';
import { shareResult } from '../on-hold/share.js';
import { drawPhone, listenForPulls } from './cord.js';
import { hideEnding, isShowingEnding, showEnding } from './ending.js';
import { LOST, MISSES, ONE_LEFT, STUCK } from './hold-lines.js';
import { countOut, drawCode, explode, pickNumber } from './passcode.js';
import { createWorld, HOOK, pullTo, REST, STEP } from './physics.js';
import { FINALE, LIVES, ROUNDS } from './rounds.js';

const SAVE_KEY = 'lumicue.wheres-my-code';
const MINUTES_PER_ROUND = 12; // the hold time drops this much each time you win a number, down to zero
const CLOSE_ENOUGH = 34; // a cord within this much of the right length was not the problem
const GAME_WIDTH = 400;
const GAME_HEIGHT = 750; // from the top of the picture to the bottom of the screen
const ROOM_FOR_WORDS = 50; // kept clear above that, so messages never touch the wall phone
const WALL_PHONE_TOP = 124;
const CODE_BOXES = { y: 580, width: 376, height: 76 };
const FAILS_BEFORE_SKIP = 2;
const UNTANGLE_TIME = 1300; // milliseconds
const HINT_PULL = { x: -130, y: 80 }; // what the demo hand does

const byId = (id) => document.getElementById(id);
const minutesLeft = () => (ROUNDS.length - won.length) * MINUTES_PER_ROUND;
const wait = (time) => new Promise((done) => setTimeout(done, time));
const view = { scale: 1, left: 0, top: 0 };
const shown = { ...REST }; // where the phone is drawn right now
const round = {}; // everything about the round being played. startRound fills it in.
let { roundNumber, won } = loadPlace(); // which round, and the numbers won so far
let fails = 0;
let knots = 0; // how tangled the cord is. Every swing adds one.
let untangleAt = 0; // when the phone started spinning the knots out

/* ---------- starting ---------- */

function startRound() {
  const plan = ROUNDS[roundNumber] ?? FINALE;
  hideEnding();
  hideHint();
  page.stage.classList.remove('is-dropped', 'is-beaten', 'is-winning', 'is-exploding', 'is-cracking', 'is-ganging-up', 'can-skip', 'is-gloating');
  page.stage.classList.toggle('is-finale', Boolean(plan.isFinale));
  page.cardArea.textContent = '';
  page.effects.textContent = '';

  Object.assign(round, {
    plan,
    world: createWorld(plan),
    phase: plan.isFinale ? 'watching' : 'aiming', // watching, aiming, swinging, dropped or won
    lives: LIVES, // only a miss costs one
    heldAt: null, // where the player is holding the phone
    hintFrom: performance.now() + (roundNumber === 0 || plan.isFinale ? 500 : 5000),
  });

  // Let the phone dangle and spin until the cord is straight again, as everybody used to do
  if (knots) untangleAt = performance.now();

  plan.shelves.forEach(addShelf);
  round.world.characters.forEach(addCharacter);
  drawCode(won, ROUNDS.length);
  updateLayout();
  showLives();
  byId('round-name').textContent = `Round ${roundNumber + 1} of ${ROUNDS.length}`;
  showMinutes(minutesLeft());
  showMessage(plan.says);
  if (plan.isFinale) {
    showOff();
    return;
  }
  announce(
    `Round ${roundNumber + 1} of ${ROUNDS.length}: ${plan.title}. ${plan.says} ${plan.who.length} to knock down. ${LIVES} lives. Only a miss costs one.`,
  );
}

function addShelf({ x, y, width }) {
  const element = document.createElement('div');
  element.className = 'shelf';
  page.cardArea.append(element);
  element.place = () => {
    Object.assign(element.style, { width: `${width * view.scale}px`, height: `${14 * view.scale}px` });
    element.style.transform = `translate(${view.left + (x - width / 2) * view.scale}px,${view.top + y * view.scale}px)`;
  };
}

function addCharacter(character, i) {
  if (character.name === 'code') {
    addCode(character);
    return;
  }
  const { bodyColors, draw } = CHARACTERS[character.name];
  character.color = pickOne(bodyColors);
  character.yelp = round.plan.who[i].yelp;
  character.element = document.createElement('div');
  character.element.className = 'character is-waiting';
  character.element.style.setProperty('--turn', i); // when it pops up in the finale
  character.element.innerHTML = `<svg viewBox="14 4 172 180" aria-hidden="true">${draw(character.color)}</svg>`;
  page.cardArea.append(character.element);
}

/** At the end, the whole code sits on the shelf, as big as it gets. */
function addCode(character) {
  character.element = document.createElement('div');
  character.element.id = 'whole-code';
  character.element.innerHTML = `${won.map((digit) => `<span>${digit}</span>`).join('')}<b>INVALID</b>`;
  page.cardArea.append(character.element);
}

/** The code lands. Then everybody you smashed comes back to stand around it and say no. */
async function showOff() {
  const { world, plan } = round;
  announce(`${plan.says} It is ${won.join(' ')}.`);
  await wait(1700);
  if (round.world !== world) return;
  page.stage.classList.add('is-ganging-up');
  shoutMessage(plan.taunt);
  announce(plan.taunt);
  await wait(2000);
  if (round.world !== world) return;
  shoutMessage(plan.dare);
  announce(plan.dare);
  round.phase = 'aiming';
  round.hintFrom = performance.now() + 1500;
}

function updateLayout() {
  const width = innerWidth;
  const height = innerHeight;
  view.scale = Math.min(width / GAME_WIDTH, height / (GAME_HEIGHT + ROOM_FOR_WORDS));
  view.left = (width - GAME_WIDTH * view.scale) / 2;
  view.top = height - GAME_HEIGHT * view.scale;
  // The message gets the space between the clock and the wall phone, and its letters are sized to fit.
  const clock = byId('clock');
  const messageTop = clock.offsetTop + clock.offsetHeight + 6;
  const wallPhoneTop = view.top + WALL_PHONE_TOP * view.scale;
  const messageHeight = Math.min(110, wallPhoneTop - messageTop - 6);
  const messageWidth = Math.min(width - 24, 520);
  Object.assign(page.message.style, {
    top: `${messageTop}px`,
    height: `${messageHeight}px`,
    left: `${(width - messageWidth) / 2}px`,
    right: `${(width - messageWidth) / 2}px`,
    // Two lines of about 23 letters, with a little extra for the tilt
    fontSize: `${Math.min(36, messageHeight / 2.95, messageWidth / 13.6)}px`,
  });
  Object.assign(page.code.style, {
    top: `${view.top + CODE_BOXES.y * view.scale}px`,
    left: `${(width - CODE_BOXES.width * view.scale) / 2}px`,
    width: `${CODE_BOXES.width * view.scale}px`,
    height: `${CODE_BOXES.height * view.scale}px`,
    fontSize: `${44 * view.scale}px`,
  });
  page.stage.style.setProperty('--scale', view.scale);
  byId('code-label').style.top = `${view.top + CODE_BOXES.y * view.scale + 3}px`;
  byId('cord-layer').setAttribute(
    'viewBox',
    `${-view.left / view.scale} ${-view.top / view.scale} ${width / view.scale} ${height / view.scale}`,
  );
  const grabSize = 130 * view.scale;
  Object.assign(byId('grab').style, {
    width: `${grabSize}px`,
    height: `${grabSize}px`,
    left: `${view.left + REST.x * view.scale - grabSize / 2}px`,
    top: `${view.top + REST.y * view.scale - grabSize / 2}px`,
  });
  page.cardArea.querySelectorAll('.shelf').forEach((shelf) => shelf.place());
}

function showLives() {
  const icon = (i) => `
    <svg viewBox="-34 -20 68 36" class="${i < round.lives ? '' : 'is-used'}" aria-hidden="true">
      <path d="M-27 -10q27 -15 54 0l5 17q-3 7 -11 6l-8 -1l-3 -11q-10 -4 -20 0l-3 11l-8 1q-8 1 -11 -6z" fill="#FF7A85"/>
    </svg>`;
  byId('lives').innerHTML = `Lives: ${Array.from({ length: LIVES }, (_, i) => icon(i)).join('')}`;
}

/* ---------- playing ---------- */

function swing(spot) {
  round.phase = 'swinging';
  round.heldAt = null;
  if (untangleAt) knots = 0;
  untangleAt = 0;
  round.startedAt = spot.x - HOOK.x; // left of the hook is below zero
  round.cord = Math.hypot(spot.x - HOOK.x, spot.y - HOOK.y);
  round.standingBefore = round.world.left().length;
  round.world.swing(spot);
  page.stage.classList.remove('is-gloating');
  hideHint();
  navigator.vibrate?.(12);
}

function knockDown(character) {
  shoutMessage(character.yelp);
  navigator.vibrate?.(20);
}

function afterSwing() {
  // You cannot lose the big finish
  if (round.plan.isFinale) {
    round.phase = 'aiming';
    round.hintFrom = performance.now() + 1500;
    showMessage(whatWentWrong());
    return;
  }
  const left = round.world.left().length;
  const gotNobody = left === round.standingBefore;
  // If the cord caught on a shelf, that was not your fault
  if (gotNobody && !round.world.wasStuck) {
    round.lives -= 1;
    showLives();
  }
  if (!round.lives) return dropRound(left);
  round.phase = 'aiming';
  round.hintFrom = performance.now() + (gotNobody ? 2500 : 6000);
  if (gotNobody) {
    replayClass(page.stage, 'is-gloating');
    // If it got stuck, that message is already up
    if (!round.world.wasStuck) showMessage(whatWentWrong());
  }
  announce(
    `${gotNobody ? whatWentWrong() : ''} ${left} still up. ${round.lives} ${round.lives === 1 ? 'life' : 'lives'} left.`,
  );
}

/** Compares the swing with where the closest character is, so the advice is true. */
function whatWentWrong() {
  const { cord, startedAt } = round;
  const gaps = round.world.left().map(({ body }) => {
    const across = body.position.x - HOOK.x;
    // The phone passes over anybody on the side it starts from.
    const isBehind = Math.abs(across) > CLOSE_ENOUGH && across * startedAt > 0;
    return { size: Math.hypot(across, body.position.y - HOOK.y) - cord, isBehind };
  });
  const closest = gaps.reduce((best, gap) => (Math.abs(gap.size) < Math.abs(best.size) ? gap : best));
  if (Math.abs(closest.size) > CLOSE_ENOUGH) return closest.size > 0 ? MISSES.tooShort : MISSES.tooLong;
  return closest.isBehind ? MISSES.wrongSide : MISSES.tooWeak;
}

function dropRound(left) {
  round.phase = 'dropped';
  hideHint();
  fails += 1;
  page.stage.classList.toggle('can-skip', fails >= FAILS_BEFORE_SKIP);
  page.stage.classList.add('is-dropped');
  replayClass(page.stage, 'is-gloating');
  shoutMessage(left === 1 ? ONE_LEFT : LOST);
  showBigButton('Try again');
  announce(`You’ve been disconnected. ${left} still up.`);
}

/* ---------- winning ---------- */

async function win() {
  const { world, plan } = round;
  const stillHere = () => round.world === world;
  round.phase = 'won';
  round.heldAt = null;
  hideHint();
  fails = 0;

  const number = pickNumber();
  const minutesBefore = minutesLeft();
  won[roundNumber] = number;
  savePlace();

  await wait(1100);
  if (!stillHere()) return;
  shoutMessage(plan.beaten);
  await wait(1200);
  if (!stillHere()) return;
  page.stage.classList.add('is-winning');
  const news = plan.wins.replace('{n}', number);
  shoutMessage(news);
  announce(news);
  await countOut(number, roundNumber, { place: toScreen, scale: view.scale });
  if (!stillHere()) return;
  rollMinutes(minutesBefore, minutesLeft());
  announce(`Hold time: ${formatMinutes(minutesLeft())}.`);
  page.stage.classList.add('is-beaten');
  showBigButton(won.length === ROUNDS.length ? 'Get my code!' : 'Next round');
}

/** Turns a spot in the game into a spot on the screen. */
const toScreen = (x, y) => ({ x: view.left + x * view.scale, y: view.top + y * view.scale });

/** The code got hit. That is all it takes. */
async function smashCode() {
  const { world } = round;
  const code = won;
  round.phase = 'won';
  hideHint();
  won = [];
  savePlace(); // the next visit starts a new call

  // Hold on that first crack for a moment...
  page.stage.classList.add('is-cracking');
  shoutMessage('CRRRRACK!');
  navigator.vibrate?.([60, 40, 60, 40, 60]);
  await wait(850);
  if (round.world !== world) return;

  // ...and up it all goes
  page.stage.classList.remove('is-cracking');
  page.stage.classList.add('is-exploding');
  showMessage('');
  navigator.vibrate?.([250]);
  const gang = [...page.cardArea.querySelectorAll('.character')].map((element) => element.innerHTML);
  await explode(code, gang, { place: toScreen, scale: view.scale });
  if (round.world === world) showEnding();
}

function showBigButton(text) {
  const button = byId('big-button');
  button.textContent = text;
  button.focus({ preventScroll: true, focusVisible: false });
}

function goToRound(number) {
  roundNumber = number;
  fails = 0;
  startRound();
  byId('grab').focus({ preventScroll: true, focusVisible: false });
}

function startOver() {
  won = [];
  savePlace();
  goToRound(0);
}

/** You still get a number, so nobody is stuck without the whole code. */
function skipRound() {
  won[roundNumber] = pickNumber();
  savePlace();
  goToRound(roundNumber + 1);
}

/* ---------- drawing, about 60 times a second ---------- */

let lastTime = performance.now();
let owed = 0;

function draw(now) {
  requestAnimationFrame(draw);
  owed = Math.min(owed + now - lastTime, STEP * 4);
  lastTime = now;
  while (owed >= STEP) {
    owed -= STEP;
    tick();
  }
  if (isShowingEnding()) return;
  drawCharacters();
  drawThePhone(now);
}

function tick() {
  const { world } = round;
  const wasStuck = world.stuckAt > 0;
  const wasSwinging = world.isSwinging;
  if (page.stage.classList.contains('is-cracking')) return; // everything freezes
  world.step().forEach(knockDown);
  if (wasSwinging && !world.isSwinging) knots = Math.min(4, knots + 1);
  if (world.stuckAt && !wasStuck) {
    shoutMessage(STUCK);
    announce(STUCK);
    navigator.vibrate?.([20, 60, 20, 60, 20]);
  }
  if (round.phase === 'won') return;
  if (round.plan.isFinale && world.isSwinging && world.phone.isSolid && world.characters.some(({ body }) => body.speed > 1.5)) {
    smashCode();
    return;
  }
  // Even a character that wobbles off late counts.
  if (!world.left().length) {
    page.stage.classList.remove('is-dropped', 'can-skip');
    win();
  } else if (round.phase === 'swinging' && world.isSettled()) {
    afterSwing();
  }
}

function drawCharacters() {
  const { scale, left, top } = view;
  for (const character of round.world.characters) {
    const { element, body, isGone } = character;
    const width = character.width * scale;
    const height = character.height * scale;
    if (isGone) {
      element.remove();
      continue;
    }
    const { x, y } = body.position;
    element.style.width = `${width}px`;
    element.style.height = `${height}px`;
    element.style.transform = `translate(${left + x * scale - width / 2}px,${top + y * scale - height / 2}px) rotate(${body.angle}rad)`;
    const far = Math.hypot(shown.x - x, shown.y - y) || 1;
    const isScared = body.speed > 1.2 || (round.world.isSwinging && far < 130);
    element.classList.toggle('is-worried', isScared);
    element.classList.toggle('is-waiting', !isScared && round.phase !== 'swinging');
    element.style.setProperty('--look-x', `${((shown.x - x) / far) * 6}px`);
    element.style.setProperty('--look-y', `${((shown.y - y) / far) * 6}px`);
  }
}

function drawThePhone(now) {
  const { world, heldAt, phase } = round;
  const { caught } = world;
  const look = { knots, caught };

  if (world.stuckAt) {
    // Tug, tug, tug
    const tug = Math.max(0, Math.sin(now / 55)) * 7;
    const { x, y } = world.phone.position;
    const far = Math.hypot(caught.x - x, caught.y - y) || 1;
    Object.assign(shown, { x: x + ((caught.x - x) / far) * tug, y: y + ((caught.y - y) / far) * tug });
  } else if (world.isSwinging) Object.assign(shown, world.phone.position);
  else if (heldAt) Object.assign(shown, heldAt);
  else if (phase === 'aiming' && now > round.hintFrom) Object.assign(shown, hintSpot(now));
  else {
    // The cord springs home
    shown.x += (REST.x - shown.x) * 0.2;
    shown.y += (REST.y + Math.sin(now / 320) * 2 - shown.y) * 0.2;
  }

  if (untangleAt) {
    const left = 1 - (now - untangleAt) / UNTANGLE_TIME;
    if (left > 0) {
      look.knots = Math.ceil(knots * left);
      look.spin = left * left * 360 * (knots + 1);
    } else {
      untangleAt = 0;
      knots = 0;
      look.knots = 0;
    }
  }
  drawPhone(shown.x, shown.y, look);
}

/* ---------- the hint: a hand shows you how to pull back ---------- */

function hintSpot(now) {
  const progress = ((now - round.hintFrom) % 2400) / 2400;
  let amount = 0;
  if (progress >= 0.15 && progress < 0.6) amount = 1 - (1 - (progress - 0.15) / 0.45) ** 3;
  else if (progress >= 0.6 && progress < 0.72) amount = 1;
  const isHolding = progress < 0.72;
  const spot = pullTo(HINT_PULL.x * amount, HINT_PULL.y * amount);
  if (isHolding) {
    const x = view.left + spot.x * view.scale - 34;
    const y = view.top + spot.y * view.scale - 6;
    page.hintHand.style.transform = `translate(${x}px,${y}px)`;
  }
  page.hintHand.classList.toggle('is-showing', isHolding);
  if (isHolding) return spot;
  // Let go: a quick pretend swing, fading back to the middle
  const after = (progress - 0.72) / 0.28;
  return pullTo(HINT_PULL.x * Math.cos(after * Math.PI * 1.5) * (1 - after), HINT_PULL.y * (1 - after));
}

function hideHint() {
  page.hintHand.classList.remove('is-showing');
}

/* ---------- saving your place (on this device only) ---------- */

function loadPlace() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    const isGood = saved.length <= ROUNDS.length && saved.every((number) => number >= 1 && number <= 9);
    if (isGood) return { roundNumber: saved.length, won: saved };
  } catch {
    // Nothing saved, or saving is blocked. Start fresh.
  }
  return { roundNumber: 0, won: [] };
}

function savePlace() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(won));
  } catch {
    // Private browsing can block saving. The game still works without it.
  }
}

/* ---------- inside the home page ---------- */

/** The home page shows this game in a frame named "demo". There, the page around it still needs to scroll. */
function adjustForHomePage() {
  if (window.name !== 'demo') return;
  document.documentElement.classList.add('is-in-page');
  page.moreGames.target = '_parent';
}

/* ---------- go ---------- */

adjustForHomePage();

listenForPulls({
  canPull: () => round.phase === 'aiming',
  getScale: () => view.scale,
  onPull(spot) {
    hideHint();
    round.heldAt = spot;
    round.hintFrom = performance.now() + (spot ? 1e9 : 1200);
  },
  onLetGo: swing,
});
byId('big-button').addEventListener('click', () => {
  if (round.phase === 'won') goToRound(roundNumber + 1);
  else startRound();
});
byId('skip').addEventListener('click', skipRound);
page.playAgain.addEventListener('click', startOver);
page.share.addEventListener('click', shareResult);
addEventListener('contextmenu', (event) => event.preventDefault());
addEventListener('resize', updateLayout);
startRound();
requestAnimationFrame(draw);
