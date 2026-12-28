/*
 * The frog game at the top of the home page. Tap to hop. Get hit, and you are back at the start.
 *
 * It has three modes:
 *   demo     the frog plays by himself, so visitors can see how it works
 *   waiting  the visitor has taken over, and everything holds still until they hop
 *   playing  traffic is moving and the visitor is in charge
 *
 * A visitor's first tap always stops the motion. People whose device asks for
 * less motion never see the demo. They start with a still road.
 */
import { createAutopilot } from './autopilot.js';
import { drawGame } from './drawing.js';
import {
  BONK_TIME,
  CELEBRATE_TIME,
  GIVE_UP_TIME,
  HOP_TIME,
  MESSAGES,
  ROAD_HEIGHT,
  ROW_HEIGHT,
  SAFE_ROW,
  START_ROW,
} from './settings.js';
import { createTraffic, isHit, moveTraffic } from './traffic.js';

const FROG_WIDTH = 24;
const ARROW_KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

const road = document.getElementById('road');
const canvas = document.getElementById('road-canvas');
const message = document.getElementById('frog-message');
const tryButton = document.getElementById('try-frog');
const score = document.getElementById('frog-score');
const scoreNumber = document.getElementById('frog-score-number');

const wantsLessMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const autopilot = createAutopilot();

let mode = wantsLessMotion ? 'waiting' : 'demo';
let visitorHasTakenOver = false;
let trucks = [];
let frog = null; // { row, column, x, y }
let hop = null; // { fromX, fromY, time } while the frog is in the air
let nextHop = null; // a tap that came mid-hop, saved for when he lands
let bonk = null; // { x, y, timeLeft } after a hit
let celebrateFor = 0; // seconds left to sit on the far side
let crossings = 0;
let sinceLastTap = 0;

/* ---------- Setting up ---------- */

export function startFrogGame() {
  fitToScreen();
  listen();
  // Draw again once the pixel font arrives, so the trucks get their proper lettering.
  Promise.all([document.fonts.load('8px Pixel'), document.fonts.load('16px Pixel')]).then(draw, () => {});
}

const middleX = () => Math.floor(canvas.width / 2) - FROG_WIDTH / 2;
const columnX = (column) => middleX() + column * ROW_HEIGHT;

function fitToScreen() {
  // The CSS picks how tall the road is. That decides how big each game pixel is: 2 on phones, 3 on laptops.
  const pixelSize = canvas.clientHeight / ROAD_HEIGHT;
  canvas.width = Math.max(150, Math.round(canvas.clientWidth / pixelSize));
  canvas.height = ROAD_HEIGHT;
  trucks = createTraffic(canvas.width);
  putFrogAtStart();
  draw();
}

function putFrogAtStart() {
  frog = { row: START_ROW, column: 0, x: middleX(), y: START_ROW * ROW_HEIGHT };
  hop = null;
  nextHop = null;
}

function draw() {
  drawGame(canvas, { trucks, bonk, frog: { x: frog.x, y: frog.y, isJumping: Boolean(hop) } });
}

/** Tells the visitor something. The demo keeps quiet, so screen readers are not flooded. */
function say(text) {
  if (mode !== 'demo') message.textContent = text;
}

/* ---------- What the visitor does ---------- */

function listen() {
  road.addEventListener('click', () => handleMove('up'));
  tryButton.addEventListener('click', () => {
    takeOver();
    road.focus({ preventScroll: true });
  });
  road.addEventListener('keydown', (event) => {
    const direction = ARROW_KEYS[event.key];
    if (!direction) return;
    event.preventDefault();
    if (!event.repeat) handleMove(direction);
  });

  // Rest when nobody can see the game
  new IntersectionObserver(([entry]) => {
    isOnScreen = entry.isIntersecting;
    run();
  }).observe(canvas);
  document.addEventListener('visibilitychange', run);

  const roadSize = () => `${canvas.clientWidth} by ${canvas.clientHeight}`;
  let size = roadSize();
  addEventListener('resize', () => {
    if (roadSize() === size) return; // a phone's address bar slid away, and the road did not change
    size = roadSize();
    fitToScreen();
  });
}

/** Ends the demo and hands the visitor the frog, with the traffic parked. */
function takeOver() {
  mode = 'waiting';
  visitorHasTakenOver = true;
  bonk = null;
  celebrateFor = 0;
  putFrogAtStart();
  tryButton.hidden = true;
  score.hidden = false;
  say(MESSAGES.yourTurn);
  draw();
}

function handleMove(direction) {
  if (!visitorHasTakenOver) return takeOver();
  if (mode === 'waiting') {
    mode = 'playing';
    say(MESSAGES.howToPlay);
  }
  sinceLastTap = 0;
  if (!bonk && celebrateFor <= 0) {
    if (hop) nextHop = direction;
    else startHop(direction);
  }
  run();
}

function startHop(direction) {
  const across = { left: -1, right: 1 }[direction] ?? 0;
  const down = { up: -1, down: 1 }[direction] ?? 0;
  const row = frog.row + down;
  const column = frog.column + across;
  const x = columnX(column);
  const isOffRoad = row > START_ROW || x < 0 || x > canvas.width - FROG_WIDTH;
  if (isOffRoad) return;
  hop = { fromX: frog.x, fromY: frog.y, time: 0 };
  frog.row = row;
  frog.column = column;
}

/* ---------- The clock ---------- */

let isOnScreen = true;
let isRunning = false;
let lastFrame = 0;

const shouldRun = () => mode !== 'waiting' && isOnScreen && !document.hidden;

function run() {
  if (isRunning || !shouldRun()) return;
  isRunning = true;
  lastFrame = performance.now();
  requestAnimationFrame(frame);
}

function frame(now) {
  isRunning = shouldRun();
  if (!isRunning) return;
  const seconds = Math.min(0.045, Math.max(0, (now - lastFrame) / 1000)); // a slow phone never skips ahead
  lastFrame = now;
  update(seconds);
  draw();
  requestAnimationFrame(frame);
}

function update(seconds) {
  moveTraffic(trucks, seconds);
  const isResting = Boolean(bonk) || celebrateFor > 0;

  if (mode === 'demo' && !hop && !isResting && autopilot.shouldHop(trucks, frog, seconds)) startHop('up');
  if (hop) moveFrog(seconds);
  if (celebrateFor > 0) celebrate(seconds);

  if (bonk) {
    bonk.timeLeft -= seconds;
    if (bonk.timeLeft <= 0) bonk = null;
  } else {
    checkForHit();
  }

  sinceLastTap += seconds;
  if (mode === 'playing' && sinceLastTap > GIVE_UP_TIME && !bonk && celebrateFor <= 0) parkTraffic();
}

function moveFrog(seconds) {
  hop.time += seconds;
  const progress = Math.min(1, hop.time / HOP_TIME);
  frog.x = hop.fromX + (columnX(frog.column) - hop.fromX) * progress;
  frog.y = hop.fromY + (frog.row * ROW_HEIGHT - hop.fromY) * progress;
  if (progress === 1) land();
}

function land() {
  hop = null;
  if (frog.row === SAFE_ROW) {
    nextHop = null;
    celebrateFor = CELEBRATE_TIME;
    if (mode === 'demo') return;
    crossings += 1;
    scoreNumber.textContent = crossings;
    say(MESSAGES.madeIt);
  } else if (nextHop) {
    const direction = nextHop;
    nextHop = null;
    startHop(direction);
  }
}

function celebrate(seconds) {
  celebrateFor -= seconds;
  if (celebrateFor > 0) return;
  putFrogAtStart();
  autopilot.restFor(0.6);
  say(MESSAGES.again);
}

function checkForHit() {
  const row = Math.round(frog.y / ROW_HEIGHT);
  if (row === SAFE_ROW || row === START_ROW || !isHit(trucks, row, frog.x)) return;
  bonk = { x: frog.x, y: row * ROW_HEIGHT, timeLeft: BONK_TIME };
  putFrogAtStart();
  autopilot.restFor(1.2);
  say(MESSAGES.bonk);
}

/** The visitor wandered off, so stop the traffic until they come back. */
function parkTraffic() {
  putFrogAtStart();
  say(MESSAGES.howToPlay);
  mode = 'waiting';
}
