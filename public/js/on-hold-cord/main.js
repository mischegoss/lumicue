/*
 * Where's My Code?
 *
 * To reach a human you need a five-number code, and nobody wants to give it to you.
 * There are five rounds, one number each. A round goes like this:
 *   1. The phone line gives you an excuse, and characters sit on shelves.  rounds.js
 *   2. The player pulls the phone back on its cord and lets go.            cord.js
 *   3. It swings out and back, and knocks down who it hits.                physics.js
 *   4. Everybody down? You win a number. If it is an 8, then 7 pieces of
 *      paperwork and 1 duck jump out.                                      passcode.js, things.js
 * You cannot lose. Every miss puts a knot in the cord, and after a few of them
 * a "Start over" button offers to untangle it.
 * Then the whole code appears, you smash it, everything explodes,
 * and a real human picks up.                                               ending.js
 */
import { CHARACTERS } from '../on-hold/art/characters/index.js';
import { pickOne, randomBetween } from '../on-hold/helpers.js';
import { announce, showMessage } from '../on-hold/messages.js';
import { page } from '../on-hold/page.js';
import { shareResult } from '../on-hold/share.js';
import { drawPhone, listenForPulls } from './cord.js';
import { hideEnding, isShowingEnding, showEnding } from './ending.js';
import { MISSES, STUCK, TOO_KNOTTED } from './hold-lines.js';
import { countOut, drawCode, explode, pickNumber } from './passcode.js';
import { createWorld, HOOK, pullTo, REST, STEP } from './physics.js';
import { FINALE, ROUNDS } from './rounds.js';

const SAVE_KEY = 'lumicue.wheres-my-code';
const CLOSE_ENOUGH = 34; // a cord within this much of the right length was not the problem
const GAME_WIDTH = 400;
const GAME_HEIGHT = 750; // from the top of the picture to the bottom of the screen
const ROOM_FOR_WORDS = 10; // kept clear above that, so messages never touch the wall phone
const WALL_PHONE_TOP = 124;
const CODE_BOXES = { y: 580, width: 376, height: 76 };
const TOO_MANY_KNOTS = 4; // misses in one round before "Start over" pops up
const UNTANGLE_TIME = 1300; // milliseconds
const TEASE_EVERY = [900, 2000]; // milliseconds between one tongue and the next
const TEASE_TIME = 1300;
const LAUGH_TIME = 2400;
const DANCE_EVERY = [5000, 8000];
const DANCE_TIME = 2800;
const MOVE_CHANCE = 0.6; // how often a dancer lands somewhere new
const HOP_TIME = 480;
const CRY_TIME = 3000; // in the big finish, how long each one gets to be the big crier
const HINT_PULL = { x: -130, y: 80 }; // what the demo hand does in the big finish

const byId = (id) => document.getElementById(id);
const wait = (time) => new Promise((done) => setTimeout(done, time));
const view = { scale: 1, left: 0, top: 0 };
const shown = { ...REST }; // where the phone is drawn right now
const round = {}; // everything about the round being played. startRound fills it in.
let { roundNumber, won } = loadPlace(); // which round, and the numbers won so far
let knots = 0; // how tangled the cord is. Every miss adds one.
let untangleAt = 0; // when the phone started spinning the knots out

/* ---------- starting ---------- */

function startRound() {
  const plan = ROUNDS[roundNumber] ?? FINALE;
  hideEnding();
  hideHint();
  page.stage.classList.remove('is-knotted', 'is-beaten', 'is-winning', 'is-exploding', 'is-cracking', 'is-ganging-up');
  page.stage.classList.toggle('is-finale', Boolean(plan.isFinale));
  page.cardArea.textContent = '';
  page.effects.textContent = '';

  Object.assign(round, {
    plan,
    world: createWorld(plan),
    phase: plan.isFinale ? 'watching' : 'aiming', // watching, aiming, swinging or won
    heldAt: null, // where the player is holding the phone
    hint: HINT_PULL, // the pull that the demo hand shows
    hintFrom: performance.now() + (roundNumber === 0 ? 1800 : 6000),
    teaseAt: performance.now() + 500, // when somebody next sticks a tongue out
    danceAt: performance.now() + 4300, // when somebody next gets big and dances
    dancer: null,
    crier: null,
    cryAt: Infinity, // when the next big cry starts. The finish sets it.
  });

  // Let the phone dangle and spin until the cord is straight again, as everybody used to do
  if (knots) untangleAt = performance.now();

  plan.shelves.forEach(addShelf);
  round.world.characters.forEach(addCharacter);
  drawCode(won, ROUNDS.length);
  updateLayout();
  if (plan.isFinale) {
    showOff();
    return;
  }
  round.hint = helpfulPull();
  showMessage(plan.says);
  announce(
    `Round ${roundNumber + 1} of ${ROUNDS.length}: ${plan.title}. ${plan.says} ${plan.who.length} to knock down.`,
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
  character.element.innerHTML = `${won.map((digit) => `<span>${digit}</span>`).join('')}`;
  page.cardArea.append(character.element);
}

/** The code lands. Then everybody you smashed comes back to stand on it and cry. */
async function showOff() {
  const { world, plan } = round;
  showMessage('');
  announce(`Your code is ${won.join(' ')}.`);
  await wait(1500);
  if (round.world !== world) return;
  page.stage.classList.add('is-ganging-up');
  round.cryAt = performance.now() + 700;
  showMessage(plan.says);
  announce(plan.says);
  await wait(500);
  if (round.world !== world) return;
  round.phase = 'aiming';
  round.hintFrom = performance.now() + 8000; // they know how by now
}

function updateLayout() {
  const width = innerWidth;
  const height = innerHeight;
  view.scale = Math.min(width / GAME_WIDTH, height / (GAME_HEIGHT + ROOM_FOR_WORDS));
  view.left = (width - GAME_WIDTH * view.scale) / 2;
  view.top = height - GAME_HEIGHT * view.scale;
  // The message gets the space above the wall phone, and its letters are sized to fit.
  const messageTop = 10;
  const wallPhoneTop = view.top + WALL_PHONE_TOP * view.scale;
  const messageHeight = Math.min(110, wallPhoneTop - messageTop - 6);
  const messageWidth = Math.min(width - 24, 520);
  Object.assign(page.message.style, {
    top: `${messageTop}px`,
    height: `${messageHeight}px`,
    left: `${(width - messageWidth) / 2}px`,
    right: `${(width - messageWidth) / 2}px`,
    // Two rows of about 23 letters, or three for a long line
    fontSize: `${Math.min(36, messageHeight / (round.plan.says.length > 46 ? 3.5 : 2.95), messageWidth / 13.6)}px`,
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
  hideHint();
  navigator.vibrate?.(12);
}

function knockDown() {
  navigator.vibrate?.(20);
}

function afterSwing() {
  // You cannot lose the big finish
  if (round.plan.isFinale) {
    round.phase = 'aiming';
    round.hintFrom = performance.now() + 1500;
    return;
  }
  const left = round.world.left().length;
  const isMiss = left === round.standingBefore && !round.world.wasStuck; // the cord catching is not your fault
  round.phase = 'aiming';
  round.hint = helpfulPull();
  round.hintFrom = performance.now() + (isMiss ? 1800 : 6000);
  if (isMiss) {
    knots = Math.min(TOO_MANY_KNOTS, knots + 1);
    everybodyLaughs();
    if (knots === TOO_MANY_KNOTS) offerToStartOver();
  }
  const tip = knots === TOO_MANY_KNOTS ? TOO_KNOTTED : whatWentWrong();
  announce(`${isMiss ? tip : ''} ${left} still up.`);
}

function everybodyLaughs() {
  const now = performance.now();
  for (const character of round.world.left()) character.laughUntil = now + LAUGH_TIME;
  round.teaseAt = now + LAUGH_TIME + 400;
  round.danceAt = Math.max(round.danceAt, now + LAUGH_TIME + 3000);
}

/** While you aim, they take turns sticking their tongues out at you. */
function tease(now) {
  if (round.plan.isFinale || round.phase !== 'aiming' || now < round.teaseAt) return;
  const standing = round.world.left();
  const rested = standing.filter((character) => character !== round.lastTease);
  round.lastTease = pickOne(rested.length ? rested : standing);
  round.lastTease.teaseUntil = now + TEASE_TIME;
  round.teaseAt = now + randomBetween(...TEASE_EVERY);
}

/** Once in a while, somebody gets big, dances at you, and hops to a perch: theirs, or a new one. Grab the phone and they run home. */
function dance(now) {
  if (round.plan.isFinale) return;
  const isBusy = round.phase !== 'aiming' || round.heldAt;
  if (round.dancer && (isBusy || now > round.danceEnds)) {
    if (!isBusy && Math.random() < MOVE_CHANCE) hopSomewhereNew(round.dancer, now);
    round.dancer = null;
    round.danceAt = now + randomBetween(...DANCE_EVERY);
  }
  if (round.dancer || isBusy || now < round.danceAt) return;
  const standing = round.world.left();
  const rested = standing.filter((character) => character !== round.lastDancer);
  round.dancer = pickOne(rested.length ? rested : standing);
  round.lastDancer = round.dancer;
  round.danceEnds = now + DANCE_TIME;
  round.hintFrom = Math.max(round.hintFrom, round.danceEnds + 500); // one show at a time
  hideHint();
}

/** The big finish: they take turns getting big and bawling on top of your code. Only the middle ones, so they fit. */
function cry(now) {
  if (round.phase === 'won' || now < round.cryAt) return;
  const middle = round.world.characters.filter(({ name, perch }) => name !== 'code' && Math.abs(perch.x - HOOK.x) < 100);
  round.crier = pickOne(middle.filter((character) => character !== round.crier));
  round.cryAt = now + CRY_TIME;
}

function hopSomewhereNew(dancer, now) {
  for (const { character, fromX, fromY } of round.world.changePerch(dancer)) character.hop = { fromX, fromY, startedAt: now };
  round.hint = helpfulPull();
}

/** Where to draw somebody. In the middle of a hop, that is partway between the old perch and the new one. */
function whereIs({ body, hop }, now) {
  const { x, y } = body.position;
  const left = hop ? 1 - (now - hop.startedAt) / HOP_TIME : 0;
  if (left <= 0) return { x, y };
  return { x: x + (hop.fromX - x) * left, y: y + (hop.fromY - y) * left - Math.sin(left * Math.PI) * 55 };
}

/** A pull that should hit whoever is lowest: enough cord to reach them, from the other side. */
function helpfulPull() {
  const spots = round.world.left().map(({ body }) => ({ x: body.position.x - HOOK.x, y: body.position.y - HOOK.y }));
  const lowest = spots.reduce((low, spot) => (spot.y > low.y ? spot : low));
  const cord = Math.hypot(lowest.x, lowest.y);
  const across = Math.min(150, cord * 0.85) * (lowest.x < 0 ? 1 : -1);
  return { x: HOOK.x + across - REST.x, y: HOOK.y + Math.sqrt(cord ** 2 - across ** 2) - REST.y };
}

/** The cord is a mess. You can untangle it and try the round again, or ignore this and keep swinging. */
function offerToStartOver() {
  page.stage.classList.add('is-knotted');
  showBigButton('Start over');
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

/* ---------- winning ---------- */

async function win() {
  const { world, plan } = round;
  const stillHere = () => round.world === world;
  round.phase = 'won';
  round.heldAt = null;
  hideHint();

  const number = pickNumber();
  won[roundNumber] = number;
  savePlace();

  await wait(1300);
  if (!stillHere()) return;
  page.stage.classList.add('is-winning');
  showMessage(''); // the number says it all
  announce(`You won a number. It is ${number}.`);
  await countOut(number, roundNumber, { oddball: plan.oddball, place: toScreen, scale: view.scale });
  if (!stillHere()) return;
  page.stage.classList.add('is-beaten');
  showBigButton(won.length === ROUNDS.length ? 'Unlock code' : 'Next round');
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
  showMessage('');
  navigator.vibrate?.([60, 40, 60, 40, 60]);
  await wait(850);
  if (round.world !== world) return;

  // ...and up it all goes
  page.stage.classList.remove('is-cracking');
  page.stage.classList.add('is-exploding');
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
  startRound();
  byId('grab').focus({ preventScroll: true, focusVisible: false });
}

function startOver() {
  won = [];
  savePlace();
  goToRound(0);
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
  tease(now);
  dance(now);
  cry(now);
  drawCharacters(now);
  drawThePhone(now);
}

function tick() {
  const { world } = round;
  const wasStuck = world.stuckAt > 0;
  if (page.stage.classList.contains('is-cracking')) return; // everything freezes
  world.step().forEach(knockDown);
  if (world.stuckAt && !wasStuck) {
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
    page.stage.classList.remove('is-knotted');
    win();
  } else if (round.phase === 'swinging' && world.isSettled()) {
    afterSwing();
  }
}

function drawCharacters(now) {
  const { scale, left, top } = view;
  for (const character of round.world.characters) {
    const { element, body, isGone } = character;
    const width = character.width * scale;
    const height = character.height * scale;
    if (isGone) {
      element.remove();
      continue;
    }
    const { x, y } = whereIs(character, now);
    element.style.width = `${width}px`;
    element.style.height = `${height}px`;
    element.style.transform = `translate(${left + x * scale - width / 2}px,${top + y * scale - height / 2}px) rotate(${body.angle}rad)`;
    const far = Math.hypot(shown.x - x, shown.y - y) || 1;
    const isSad = Boolean(round.plan.isFinale);
    const isScared = !isSad && (body.speed > 1.2 || (round.world.isSwinging && far < 130));
    element.classList.toggle('is-sad', isSad);
    element.classList.toggle('is-bawling', character === round.crier);
    element.classList.toggle('is-worried', isScared);
    const isLaughing = !isScared && now < character.laughUntil;
    const isDancing = character === round.dancer;
    const isTeasing = !isScared && !isLaughing && !isDancing && now < character.teaseUntil;
    element.classList.toggle('is-dancing', isDancing);
    element.classList.toggle('is-laughing', isLaughing);
    element.classList.toggle('is-teasing', isTeasing);
    element.classList.toggle('is-waiting', !isSad && !isScared && !isLaughing && !isTeasing && !isDancing && round.phase !== 'swinging');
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
  const { x: pullX, y: pullY } = round.hint;
  const spot = pullTo(pullX * amount, pullY * amount);
  if (isHolding) {
    const x = view.left + spot.x * view.scale - 34;
    const y = view.top + spot.y * view.scale - 6;
    page.hintHand.style.transform = `translate(${x}px,${y}px)`;
  }
  page.hintHand.classList.toggle('is-showing', isHolding);
  if (isHolding) return spot;
  // Let go: a quick pretend swing, fading back to the middle
  const after = (progress - 0.72) / 0.28;
  return pullTo(pullX * Math.cos(after * Math.PI * 1.5) * (1 - after), pullY * (1 - after));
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
page.playAgain.addEventListener('click', startOver);
page.share.addEventListener('click', shareResult);
addEventListener('contextmenu', (event) => event.preventDefault());
addEventListener('resize', updateLayout);
startRound();
requestAnimationFrame(draw);
