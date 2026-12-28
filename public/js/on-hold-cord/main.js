/*
 * On Hold? Smash It!
 *
 * One call has five rounds. A round goes like this:
 *   1. Characters sit on shelves, being unhelpful.                rounds.js
 *   2. The player pulls the phone back on its cord and lets go.   cord.js
 *   3. It swings out and back, and knocks down who it hits.       physics.js
 *   4. Everybody down? You win a number for your passcode.        passcode.js
 *      If it is an 8, then 8 ducks jump out, or 8 of something.   things.js
 *      Out of tries? You've been disconnected. Try again right away.
 * With all five numbers, a real human picks up.                   ending.js
 */
import { CHARACTERS } from '../on-hold/art/characters/index.js';
import { pickOne, replayClass } from '../on-hold/helpers.js';
import {
  announce,
  flashTimeChange,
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
import { checkCode, countOut, describe, drawCode, pickNumber } from './passcode.js';
import { CHARACTER_SIZE, createWorld, HOOK, pullTo, REST, STEP } from './physics.js';
import { ROUNDS, TRIES } from './rounds.js';
import { THINGS } from './things.js';

const SAVE_KEY = 'lumicue.on-hold.passcode';
const STARTING_MINUTES = 180; // one clock for the whole round. It always stays above zero.
const MINUTES_OFF = [0, 5, 12, 20, 30, 40]; // for knocking down 1, 2, 3, 4 or 5 in one swing
const MINUTES_FOR_A_MISS = 10;
const CLOSE_ENOUGH = 34; // a cord within this much of the right length was not the problem
const GAME_WIDTH = 400;
const GAME_HEIGHT = 750; // from the top of the picture to the bottom of the screen
const ROOM_FOR_WORDS = 50; // kept clear above that, so messages never touch the wall phone
const WALL_PHONE_TOP = 124;
const CODE_BOXES = { y: 580, width: 376, height: 76 };
const FAILS_BEFORE_SKIP = 2;
const HINT_PULL = { x: -130, y: 80 }; // what the demo hand does. 

const byId = (id) => document.getElementById(id);
const wait = (time) => new Promise((done) => setTimeout(done, time));
const view = { scale: 1, left: 0, top: 0 };
const shown = { ...REST }; // where the phone is drawn right now
const round = {}; // everything about the round being played. startRound fills it in.
let { roundNumber, minutes, won } = loadPlace(); // which round, the hold time, and the passcode so far
let fails = 0;

/* ---------- starting ---------- */

function startRound() {
  const plan = ROUNDS[roundNumber];
  hideEnding();
  hideHint();
  page.stage.classList.remove('is-dropped', 'is-beaten', 'is-winning', 'is-finishing', 'can-skip', 'is-gloating');
  page.cardArea.textContent = '';
  page.effects.textContent = '';

  Object.assign(round, {
    plan,
    world: createWorld(plan),
    phase: 'aiming', // aiming, swinging, dropped or won
    tries: TRIES,
    counted: 0, // how many knocked-down characters have already come off the clock
    minutesOff: 0, // what this round has taken off the clock so far
    heldAt: null, // where the player is holding the phone
    hintFrom: performance.now() + (roundNumber === 0 ? 500 : 5000),
  });

  plan.shelves.forEach(addShelf);
  round.world.characters.forEach(addCharacter);
  drawCode(won, ROUNDS.length);
  updateLayout();
  showTries();
  byId('round-name').textContent = `Round ${roundNumber + 1} of ${ROUNDS.length}`;
  showMinutes(minutes);
  showMessage(plan.says);
  announce(
    `Round ${roundNumber + 1} of ${ROUNDS.length}: ${plan.title}. ${plan.says} ${plan.who.length} to knock down. ${TRIES} tries.`,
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
  const { bodyColors, draw } = CHARACTERS[character.name];
  character.color = pickOne(bodyColors);
  character.yelp = round.plan.who[i].yelp;
  character.element = document.createElement('div');
  character.element.className = 'character is-waiting';
  character.element.innerHTML = `<svg viewBox="14 4 172 180" aria-hidden="true">${draw(character.color)}</svg>`;
  page.cardArea.append(character.element);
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
  byId('code-label').style.top = `${view.top + CODE_BOXES.y * view.scale + 3}px`;
  page.timeChange.style.top = `${view.top + 330 * view.scale}px`;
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

function showTries() {
  const icon = (i) => `
    <svg viewBox="-34 -20 68 36" class="${i < round.tries ? '' : 'is-used'}" aria-hidden="true">
      <path d="M-27 -10q27 -15 54 0l5 17q-3 7 -11 6l-8 -1l-3 -11q-10 -4 -20 0l-3 11l-8 1q-8 1 -11 -6z" fill="#FF7A85"/>
    </svg>`;
  byId('tries').innerHTML = `Tries: ${Array.from({ length: TRIES }, (_, i) => icon(i)).join('')}`;
}

/* ---------- playing ---------- */

function swing(spot) {
  round.phase = 'swinging';
  round.tries -= 1;
  round.heldAt = null;
  round.startedAt = spot.x - HOOK.x; // left of the hook is below zero
  round.cord = Math.hypot(spot.x - HOOK.x, spot.y - HOOK.y);
  round.standingBefore = round.world.left().length;
  round.world.swing(spot);
  page.stage.classList.remove('is-gloating');
  showTries();
  hideHint();
  navigator.vibrate?.(12);
}

function knockDown(character) {
  shoutMessage(character.yelp);
  navigator.vibrate?.(20);
}

/** Settles up after a swing. The better the swing, the more time comes off. A miss adds time. */
function settleTime() {
  const down = round.plan.who.length - round.world.left().length;
  const change = down === round.counted ? MINUTES_FOR_A_MISS : -MINUTES_OFF[down - round.counted];
  round.counted = down;
  if (change < 0) round.minutesOff -= change;
  changeMinutes(change);
}

function changeMinutes(change) {
  const before = minutes;
  minutes += change;
  rollMinutes(before, minutes);
  flashTimeChange(`${change > 0 ? '+' : '−'}${Math.abs(change)} min`, change > 0);
}

function afterSwing() {
  const left = round.world.left().length;
  const gotNobody = left === round.standingBefore;
  settleTime();
  if (!round.tries) return dropRound(left);
  round.phase = 'aiming';
  round.hintFrom = performance.now() + (gotNobody ? 2500 : 6000);
  if (gotNobody) {
    replayClass(page.stage, 'is-gloating');
    // If it got stuck, that message is already up
    if (!round.world.wasStuck) showMessage(whatWentWrong());
  }
  announce(
    `${gotNobody ? whatWentWrong() : ''} ${left} still up. ${round.tries} ${round.tries === 1 ? 'try' : 'tries'} left. Hold time: ${formatMinutes(minutes)}.`,
  );
}

/** Everybody climbs back on the shelf, so the time they took off comes back too. Misses still count. */
function tryAgain() {
  minutes += round.minutesOff;
  startRound();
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
  settleTime();

  const number = pickNumber(won);
  won[roundNumber] = number;
  const isLastRound = roundNumber === ROUNDS.length - 1;
  if (isLastRound) savePlace(0, STARTING_MINUTES, []);
  else savePlace(roundNumber + 1, minutes, won);

  await wait(1100);
  if (!stillHere()) return;
  shoutMessage(plan.beaten);
  await wait(1000);
  if (!stillHere()) return;
  page.stage.classList.add('is-winning');
  shoutMessage(describe(number));
  announce(`${describe(number)} Your next number is ${number.digit}.`);
  await countOut(number, roundNumber, {
    place: (x, y) => ({ x: view.left + x * view.scale, y: view.top + y * view.scale }),
    scale: view.scale,
  });
  if (!stillHere()) return;
  if (isLastRound) {
    finishCall();
    return;
  }
  page.stage.classList.add('is-beaten');
  showBigButton('Next round');
}

async function finishCall() {
  const { world } = round;
  page.stage.classList.remove('is-dropped', 'can-skip', 'is-winning');
  page.stage.classList.add('is-finishing');
  drawCode(won, ROUNDS.length);
  await checkCode((text) => {
    if (round.world !== world) return;
    shoutMessage(text);
    announce(text);
  });
  if (round.world === world) showEnding(minutes);
}

function showBigButton(text) {
  const button = byId('big-button');
  button.textContent = text;
  button.focus({ preventScroll: true, focusVisible: false });
}

function goToRound(number) {
  roundNumber = number;
  fails = 0;
  savePlace(roundNumber, minutes, won);
  startRound();
  byId('grab').focus({ preventScroll: true, focusVisible: false });
}

function startOver() {
  minutes = STARTING_MINUTES;
  won = [];
  goToRound(0);
}

/** You still get a number, so nobody is stuck without the whole code. */
function skipRound() {
  minutes += round.minutesOff;
  won[roundNumber] = pickNumber(won);
  if (roundNumber < ROUNDS.length - 1) {
    goToRound(roundNumber + 1);
    return;
  }
  round.phase = 'won';
  savePlace(0, STARTING_MINUTES, []);
  finishCall();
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
  world.step().forEach(knockDown);
  if (world.stuckAt && !wasStuck) {
    shoutMessage(STUCK);
    announce(STUCK);
    navigator.vibrate?.([20, 60, 20, 60, 20]);
  }
  if (round.phase === 'won') return;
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
  const size = CHARACTER_SIZE * scale;
  for (const character of round.world.characters) {
    const { element, body, isGone } = character;
    if (isGone) {
      element.remove();
      continue;
    }
    const { x, y } = body.position;
    element.style.width = `${size}px`;
    element.style.height = `${size}px`;
    element.style.transform = `translate(${left + x * scale - size / 2}px,${top + y * scale - size / 2}px) rotate(${body.angle}rad)`;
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
  if (world.stuckAt) {
    // Tug, tug, tug
    const tug = Math.max(0, Math.sin(now / 55)) * 7;
    const { x, y } = world.phone.position;
    const far = Math.hypot(HOOK.x - x, HOOK.y - y);
    Object.assign(shown, { x: x + ((HOOK.x - x) / far) * tug, y: y + ((HOOK.y - y) / far) * tug });
  } else if (world.isSwinging) Object.assign(shown, world.phone.position);
  else if (heldAt) Object.assign(shown, heldAt);
  else if (phase === 'aiming' && now > round.hintFrom) Object.assign(shown, hintSpot(now));
  else {
    // The cord springs home
    shown.x += (REST.x - shown.x) * 0.2;
    shown.y += (REST.y + Math.sin(now / 320) * 2 - shown.y) * 0.2;
  }
  drawPhone(shown.x, shown.y);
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
    const isGood = ROUNDS[saved.roundNumber] && saved.minutes > 0 && saved.won.length === saved.roundNumber && saved.won.every(({ digit, thing }) => digit && THINGS[thing]);
    if (isGood) return saved;
  } catch {
    // Nothing saved, or saving is blocked. Start fresh.
  }
  return { roundNumber: 0, minutes: STARTING_MINUTES, won: [] };
}

function savePlace(number, time, code) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ roundNumber: number, minutes: time, won: code }));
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
  else tryAgain();
});
byId('skip').addEventListener('click', skipRound);
page.playAgain.addEventListener('click', startOver);
page.share.addEventListener('click', shareResult);
addEventListener('contextmenu', (event) => event.preventDefault());
addEventListener('resize', updateLayout);
startRound();
requestAnimationFrame(draw);
