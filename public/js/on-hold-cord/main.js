/*
 * On Hold? Shred It!
 *
 * One call goes like this:
 *   1. Characters sit on a shelf, being unhelpful.                levels.js
 *   2. The player pulls the phone back on its cord and lets go.   cord.js
 *   3. It swings out and back, and knocks down who it hits.       physics.js
 *   4. Everybody down? The bill gets shredded and a random
 *      reward pops out.                                           rewards.js
 *      Out of tries? You've been disconnected. Redial right away.
 *
 * The drawings, shredder and noodles are in js/on-hold.
 */
import { CHARACTERS } from '../on-hold/art/characters/index.js';
import { HUMANS } from '../on-hold/content/humans.js';
import { hideEnding, isShowingEnding, showEnding } from '../on-hold/ending.js';
import { game } from '../on-hold/game-state.js';
import { pickOne, replayClass } from '../on-hold/helpers.js';
import { announce, flashTimeChange, formatMinutes, rollMinutes, shoutMessage, showMessage, showMinutes } from '../on-hold/hold-time.js';
import { layout } from '../on-hold/layout.js';
import { addNoodles } from '../on-hold/noodles.js';
import { page } from '../on-hold/page.js';
import { shareResult } from '../on-hold/share.js';
import { shredCard } from '../on-hold/shredder.js';
import { SURPRISE_ANIMATIONS } from '../on-hold/surprise-animations.js';
import { drawPhone, listenForPulls } from './cord.js';
import { INTERRUPTIONS, LOST, MISSES, ONE_LEFT } from './hold-lines.js';
import { LEVELS, TRIES } from './levels.js';
import { CHARACTER_SIZE, createWorld, HOOK, pullTo, REST, SLOT_Y, STEP } from './physics.js';
import { REWARDS } from './rewards.js';

const SAVE_KEY = 'lumicue.on-hold-cord';
const STARTING_MINUTES = 60; // one clock for the whole game, not one per call
const MINUTES_OFF = [0, 5, 12, 20, 30]; // for knocking down 1, 2, 3 or 4 in one swing
const MINUTES_FOR_A_MISS = 10;
const INTERRUPT_EVERY = 6500; // milliseconds
const CLOSE_ENOUGH = 34; // a cord within this much of the right length was not the problem
const GAME_WIDTH = 400;
const GAME_HEIGHT = 760; // from the top of the picture to the bottom of the screen
const ROOM_FOR_WORDS = 50; // kept clear above that, so messages never touch the wall phone
const WALL_PHONE_TOP = 124;
const FAILS_BEFORE_SKIP = 2;
const HINT_PULL = { x: -130, y: 80 }; // what the demo hand does. On the first call, copying it works.

const byId = (id) => document.getElementById(id);
const wait = (time) => new Promise((done) => setTimeout(done, time));
const view = { scale: 1, left: 0, top: 0 };
const shown = { ...REST }; // where the phone is drawn right now
const call = {}; // everything about the call being played. startCall fills it in.
let { levelNumber, minutes } = loadPlace(); // which call, and the hold time so far
let fails = 0;
let lastReward = null;

/* ---------- starting ---------- */

function startCall() {
  const level = LEVELS[levelNumber];
  hideEnding();
  hideHint();
  page.stage.classList.remove('is-dropped', 'is-beaten', 'is-paying', 'can-skip', 'is-gloating');
  page.cardArea.textContent = '';
  page.cardArea.style.clipPath = '';
  page.effects.textContent = '';
  page.noodles.textContent = '';
  page.output.querySelectorAll('.on-the-pile, .strip').forEach((element) => element.remove());
  game.card = null;
  game.shredding = null;

  Object.assign(call, {
    level,
    world: createWorld(level),
    phase: 'aiming', // aiming, swinging, dropped or won
    tries: TRIES,
    counted: 0, // how many knocked-down characters have already come off the clock
    minutesOff: 0, // what this call has taken off the clock so far
    // The first call keeps its instructions on screen until the player has had a swing
    interruptAt: levelNumber === 0 ? Infinity : performance.now() + INTERRUPT_EVERY * 1.4,
    heldAt: null, // where the player is holding the phone
    hintFrom: performance.now() + (levelNumber === 0 ? 500 : 5000),
  });

  level.shelves.forEach(addShelf);
  call.world.characters.forEach(addCharacter);
  updateLayout();
  showTries();
  byId('call-name').textContent = `Call ${levelNumber + 1} of ${LEVELS.length}`;
  showMinutes(minutes);
  showMessage(level.says);
  announce(`Call ${levelNumber + 1} of ${LEVELS.length}: ${level.title}. ${level.who.length} to knock down. ${TRIES} tries.`);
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
  character.yelp = call.level.who[i].yelp;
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
  const slotY = view.top + SLOT_Y * view.scale;
  const cardWidth = 270 * view.scale;

  // The shredder, noodles, rewards and ending read these.
  Object.assign(layout, {
    screenWidth: width,
    screenHeight: height,
    cardWidth,
    cardHeight: cardWidth * 1.2,
    cardX: (width - cardWidth) / 2,
    cardY: slotY - cardWidth * 1.2 - 40 * view.scale,
    slotY,
    outputY: slotY + 66,
    outputHeight: height - slotY - 66,
  });
  // The message gets the space between the clock and the wall phone, and its letters are sized to fit.
  const clock = byId('clock');
  const messageTop = clock.offsetTop + clock.offsetHeight + 6;
  const wallPhoneTop = view.top + WALL_PHONE_TOP * view.scale;
  const messageHeight = Math.min(110, wallPhoneTop - messageTop - 6);
  const messageWidth = Math.min(width - 24, 520);
  page.stage.style.setProperty('--card-width', `${cardWidth}px`);
  page.stage.style.setProperty('--card-height', `${cardWidth * 1.2}px`);
  Object.assign(page.message.style, {
    top: `${messageTop}px`,
    height: `${messageHeight}px`,
    left: `${(width - messageWidth) / 2}px`,
    right: `${(width - messageWidth) / 2}px`,
    // Two lines of about 23 letters, with a little extra for the tilt
    fontSize: `${Math.min(36, messageHeight / 2.95, messageWidth / 13.6)}px`,
  });
  page.output.style.top = `${layout.outputY}px`;
  page.shredder.style.top = `${slotY}px`;
  page.timeChange.style.top = `${view.top + 330 * view.scale}px`;
  byId('call-stars').style.top = `${messageTop + messageHeight + 4}px`;
  byId('redial').style.top = `${messageTop + messageHeight + 68}px`;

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
    <svg viewBox="-34 -20 68 36" class="${i < call.tries ? '' : 'is-used'}" aria-hidden="true">
      <path d="M-27 -10q27 -15 54 0l5 17q-3 7 -11 6l-8 -1l-3 -11q-10 -4 -20 0l-3 11l-8 1q-8 1 -11 -6z" fill="#FF7A85"/>
    </svg>`;
  byId('tries').innerHTML = `Tries: ${Array.from({ length: TRIES }, (_, i) => icon(i)).join('')}`;
}

/* ---------- playing ---------- */

function swing(spot) {
  call.phase = 'swinging';
  call.tries -= 1;
  call.heldAt = null;
  call.startedAt = spot.x - HOOK.x; // left of the hook is below zero
  call.cord = Math.hypot(spot.x - HOOK.x, spot.y - HOOK.y);
  call.standingBefore = call.world.left().length;
  call.world.swing(spot);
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
  const down = call.level.who.length - call.world.left().length;
  const change = down === call.counted ? MINUTES_FOR_A_MISS : -MINUTES_OFF[down - call.counted];
  call.counted = down;
  if (change < 0) call.minutesOff -= change;
  changeMinutes(change);
}

function changeMinutes(change) {
  const before = minutes;
  minutes += change;
  rollMinutes(before, minutes);
  flashTimeChange(`${change > 0 ? '+' : '−'}${Math.abs(change)} min`, change > 0);
}

function afterSwing() {
  const left = call.world.left().length;
  const gotNobody = left === call.standingBefore;
  settleTime();
  if (!call.tries) return dropCall(left);
  call.phase = 'aiming';
  call.hintFrom = performance.now() + (gotNobody ? 2500 : 6000);
  call.interruptAt = performance.now() + INTERRUPT_EVERY;
  if (gotNobody) {
    replayClass(page.stage, 'is-gloating');
    showMessage(whatWentWrong());
  }
  announce(
    `${gotNobody ? whatWentWrong() : ''} ${left} still up. ${call.tries} ${call.tries === 1 ? 'try' : 'tries'} left. Hold time: ${formatMinutes(minutes)}.`,
  );
}

/** Everybody climbs back on the shelf, so the time they took off comes back too. Misses still count. */
function redial() {
  minutes += call.minutesOff;
  startCall();
}

/** Compares the swing with where the closest character is, so the advice is true. */
function whatWentWrong() {
  const { cord, startedAt } = call;
  const gaps = call.world.left().map(({ body }) => {
    const across = body.position.x - HOOK.x;
    // The phone passes over anybody on the side it starts from.
    const isBehind = Math.abs(across) > CLOSE_ENOUGH && across * startedAt > 0;
    return { size: Math.hypot(across, body.position.y - HOOK.y) - cord, isBehind };
  });
  const closest = gaps.reduce((best, gap) => (Math.abs(gap.size) < Math.abs(best.size) ? gap : best));
  if (Math.abs(closest.size) > CLOSE_ENOUGH) return closest.size > 0 ? MISSES.tooShort : MISSES.tooLong;
  return closest.isBehind ? MISSES.wrongSide : MISSES.tooWeak;
}

/** Hold messages always cut in when you are trying to do something. */
function interrupt(now) {
  if (call.phase !== 'aiming' || now < call.interruptAt) return;
  call.interruptAt = now + INTERRUPT_EVERY;
  call.interruption = pickOne(INTERRUPTIONS.filter((line) => line !== call.interruption));
  shoutMessage(call.interruption);
}

function dropCall(left) {
  call.phase = 'dropped';
  hideHint();
  fails += 1;
  page.stage.classList.toggle('can-skip', fails >= FAILS_BEFORE_SKIP);
  page.stage.classList.add('is-dropped');
  replayClass(page.stage, 'is-gloating');
  shoutMessage(left === 1 ? ONE_LEFT : pickOne(LOST));
  showBigButton('Redial. Sigh.');
  announce(`You’ve been disconnected. ${left} still up.`);
}

/* ---------- winning: shred the bill, get a reward ---------- */

async function win() {
  const { world, level } = call;
  const stillHere = () => call.world === world;
  call.phase = 'won';
  call.heldAt = null;
  hideHint();
  fails = 0;
  settleTime();
  const isLastCall = levelNumber === LEVELS.length - 1;
  savePlace(isLastCall ? 0 : levelNumber + 1, isLastCall ? STARTING_MINUTES : minutes);

  await wait(1100);
  if (!stillHere()) return;
  shoutMessage(level.beaten);
  await wait(900);
  if (!stillHere()) return;
  dealBill();
  announce(`Now shredding a bill. ${level.bill}`);
  await wait(1500);
  if (!stillHere()) return;
  shoutMessage('Shred it!');
  await new Promise((done) => shredCard(done));
  if (!stillHere()) return;

  const extra = Math.min(4, game.plan.cards.length);
  for (let i = 0; i < extra; i++) addNoodles(i, true);
  await wait(350);
  if (!stillHere()) return;
  const reward = pickOne(REWARDS.filter((r) => r !== lastReward));
  lastReward = reward;
  SURPRISE_ANIMATIONS[reward.kind]();
  shoutMessage(reward.text);
  announce(reward.text);

  await wait(1500);
  if (!stillHere()) return;
  if (isLastCall) showLastEnding();
  else showCallBeaten();
}

function dealBill() {
  const background = '#FFF6D6';
  const { bodyColors, draw } = CHARACTERS.envelope;
  const body = pickOne(bodyColors);
  const element = document.createElement('div');
  element.className = 'card is-popping-up';
  element.style.background = background;
  element.innerHTML = `<svg viewBox="0 0 200 190" aria-hidden="true">${draw(body)}</svg><p>${call.level.bill}</p>`;
  element.style.transform = `translate(${layout.cardX}px,${layout.cardY}px)`;
  page.cardArea.append(element);
  page.stage.classList.add('is-paying');
  // From here on, things that go down go into the shredder, not behind it.
  page.cardArea.style.clipPath = `inset(0 0 ${layout.screenHeight - layout.slotY - 14}px 0)`;

  game.card = { element, content: {}, x: layout.cardX, y: layout.cardY, turn: 0 };
  // The bill first, then everybody who got knocked down. They all peek out at the end.
  const colors = call.world.characters.map(({ color }) => ({ background: color, body: color }));
  game.plan = { cards: [{ background, body }, ...colors] };
}

const starCount = () => 3 - Math.max(0, TRIES - call.tries - call.level.par);

function drawStars(element) {
  const star = (_, i) => `
    <svg viewBox="0 0 60 58" style="animation-delay:${0.15 + i * 0.16}s">
      <path d="M30 4l8 17 18 2-13 13 3 18-16-9-16 9 3-18L4 23l18-2z" fill="${i < starCount() ? '#FFE14D' : '#2a13a6'}"
        stroke="#1D1147" stroke-width="4" stroke-linejoin="round"/>
    </svg>`;
  element.innerHTML = Array.from({ length: 3 }, star).join('');
  element.setAttribute('aria-label', `${starCount()} out of 3 stars`);
}

function showCallBeaten() {
  drawStars(byId('call-stars'));
  page.stage.classList.add('is-beaten');
  showBigButton('Next call!');
}

function showLastEnding() {
  Object.assign(game.plan, {
    human: pickOne(HUMANS).name,
    ending: `After ${formatMinutes(minutes)}, {name} says “Thanks for holding! Can you hold?” No, {name}.`,
  });
  page.playAgain.textContent = 'Play again';
  page.share.hidden = false;
  drawStars(byId('stars'));
  showEnding();
}

function showBigButton(text) {
  const button = byId('redial');
  button.textContent = text;
  button.focus({ preventScroll: true, focusVisible: false });
}

function goToCall(number) {
  levelNumber = number % LEVELS.length;
  if (levelNumber === 0) minutes = STARTING_MINUTES;
  fails = 0;
  savePlace(levelNumber, minutes);
  startCall();
  byId('grab').focus({ preventScroll: true, focusVisible: false });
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
  interrupt(now);
}

function tick() {
  const { world } = call;
  world.step().forEach(knockDown);
  if (call.phase === 'won') return;
  // Even a character that wobbles off late counts.
  if (!world.left().length) {
    page.stage.classList.remove('is-dropped', 'can-skip');
    win();
  } else if (call.phase === 'swinging' && world.isSettled()) {
    afterSwing();
  }
}

function drawCharacters() {
  const { scale, left, top } = view;
  const size = CHARACTER_SIZE * scale;
  for (const character of call.world.characters) {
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
    const isScared = body.speed > 1.2 || (call.world.isSwinging && far < 130);
    element.classList.toggle('is-worried', isScared);
    element.classList.toggle('is-waiting', !isScared && call.phase !== 'swinging');
    element.style.setProperty('--look-x', `${((shown.x - x) / far) * 6}px`);
    element.style.setProperty('--look-y', `${((shown.y - y) / far) * 6}px`);
  }
}

function drawThePhone(now) {
  const { world, heldAt, phase } = call;
  if (world.isSwinging) Object.assign(shown, world.phone.position);
  else if (heldAt) Object.assign(shown, heldAt);
  else if (phase === 'aiming' && now > call.hintFrom) Object.assign(shown, hintSpot(now));
  else {
    // The cord springs home
    shown.x += (REST.x - shown.x) * 0.2;
    shown.y += (REST.y + Math.sin(now / 320) * 2 - shown.y) * 0.2;
  }
  drawPhone(shown.x, shown.y);
}

/* ---------- the hint: a hand shows you how to pull back ---------- */

function hintSpot(now) {
  const progress = ((now - call.hintFrom) % 2400) / 2400;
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
    if (LEVELS[saved.levelNumber] && saved.minutes > 0) return saved;
  } catch {
    // Nothing saved, or saving is blocked. Start fresh.
  }
  return { levelNumber: 0, minutes: STARTING_MINUTES };
}

function savePlace(number, time) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ levelNumber: number, minutes: time }));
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
  canPull: () => call.phase === 'aiming',
  getScale: () => view.scale,
  onPull(spot) {
    hideHint();
    call.heldAt = spot;
    call.hintFrom = performance.now() + (spot ? 1e9 : 1200);
  },
  onLetGo: swing,
});
byId('redial').addEventListener('click', () => {
  if (call.phase === 'won') goToCall(levelNumber + 1);
  else redial();
});
byId('skip').addEventListener('click', () => {
  minutes += call.minutesOff;
  goToCall(levelNumber + 1);
});
page.playAgain.addEventListener('click', () => goToCall(0));
page.share.addEventListener('click', shareResult);
addEventListener('contextmenu', (event) => event.preventDefault());
addEventListener('resize', updateLayout);
startCall();
requestAnimationFrame(draw);
