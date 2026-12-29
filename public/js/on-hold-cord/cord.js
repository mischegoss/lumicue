/* The phone on its curly cord: pulling it back, and drawing it. */
import { HOOK, pullTo, REST, SMALLEST_PULL } from './physics.js';

const byId = (id) => document.getElementById(id);
const CURLS = 9;
const KNOTS = [0.5, 0.26, 0.74, 0.38]; // where each new knot goes, from the wall (0) to the phone (1)
const KNOT_WIDTH = 0.1;

/** A stretch of curly cord. It is curly when short and nearly straight when stretched. */
function strand(from, to, knots = 0) {
  const across = to.x - from.x;
  const down = to.y - from.y;
  const length = Math.hypot(across, down) || 1;
  const curl = Math.max(2.5, 13 - length / 28);
  const steps = CURLS * 10;
  let path = '';
  for (let i = 0; i <= steps; i++) {
    const along = i / steps;
    const angle = along * CURLS * Math.PI * 2;
    const calmEnds = Math.min(1, along * 8, (1 - along) * 8);
    let side = Math.sin(angle) * curl * calmEnds;
    let distance = along * length + Math.cos(angle) * curl * 0.3 * calmEnds;
    KNOTS.slice(0, knots).forEach((spot, k) => {
      const near = (along - spot) / KNOT_WIDTH;
      if (Math.abs(near) >= 1) return;
      // One big sloppy loop, off to one side
      const turn = (near + 1) * Math.PI;
      const size = 11 + k * 2;
      side += (1 - Math.cos(turn)) * size * (k % 2 ? -1 : 1);
      distance += Math.sin(turn) * size;
    });
    const x = from.x + (across * distance - down * side) / length;
    const y = from.y + (down * distance + across * side) / length;
    path += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return path;
}

/** Loops around the end of a shelf, one more for each bit of a turn. */
function wraps({ x, y, turned, inward }) {
  const count = Math.min(3, 1 + Math.floor(turned / 2.4));
  return Array.from({ length: count }, (_, i) => {
    const middle = x + inward * (5 + i * 9);
    return `M${middle - 5} ${y - 13}a8 14 ${8 * inward} 1 0 10 0a8 14 ${8 * inward} 1 0 -10 0`;
  }).join('');
}

/**
 * Draws the phone at a spot, with its cord.
 *   knots   how tangled the cord is, from 0 to 4
 *   spin    extra turn for the phone, in degrees, while it untangles itself
 *   caught  set while the cord is wound around a shelf (see physics.js)
 */
export function drawPhone(x, y, { knots = 0, spin = 0, caught = null } = {}) {
  const from = caught ?? HOOK;
  const turn = (Math.atan2(from.x - x, y - from.y) * 180) / Math.PI;
  byId('handset').setAttribute('transform', `translate(${x} ${y}) rotate(${turn + spin})`);
  const length = Math.hypot(x - from.x, y - from.y) || 1;
  const phoneTop = { x: x + ((from.x - x) / length) * 12, y: y + ((from.y - y) / length) * 12 };
  const path = caught
    ? strand(HOOK, caught, knots) + wraps(caught) + strand(caught, phoneTop)
    : strand(HOOK, phoneTop, knots);
  byId('cord').setAttribute('d', path);
  byId('cord-ink').setAttribute('d', path);
}

/**
 * Listens for one finger, the mouse, or the keyboard.
 *   canPull()     is it the player's turn?
 *   getScale()    how much the picture is zoomed
 *   getKnots()    how many knots are in the cord. They make it shorter.
 *   onPull(spot)  the phone is being held at this spot ("null" means they changed their mind)
 *   onLetGo(spot)
 */
export function listenForPulls({ canPull, getScale, getKnots, onPull, onLetGo }) {
  const grab = byId('grab');
  let drag = null;
  let keys = null; // the pull, when it is set by arrow keys

  const setUsingKeys = (isUsing) => byId('stage').classList.toggle('is-using-keys', isUsing);
  addEventListener('keydown', (event) => {
    if (event.key === 'Tab' || event.key.startsWith('Arrow')) setUsingKeys(true);
  });
  // Tab can move into the game from the page around it, where we never hear the key itself
  addEventListener('keyup', (event) => {
    if (event.key === 'Tab') setUsingKeys(true);
  });
  addEventListener('pointerdown', () => setUsingKeys(false), true);

  grab.addEventListener('pointerdown', (event) => {
    if (!canPull() || drag) return;
    event.preventDefault();
    grab.focus({ preventScroll: true, focusVisible: false });
    try {
      grab.setPointerCapture(event.pointerId);
    } catch {
      // Some browsers refuse this. Dragging still works.
    }
    keys = null;
    drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY, x: 0, y: 0 };
    onPull(pullTo(0, 0));
  });

  addEventListener('pointermove', (event) => {
    if (event.pointerId !== drag?.id || !canPull()) return;
    drag.x = (event.clientX - drag.startX) / getScale();
    drag.y = (event.clientY - drag.startY) / getScale();
    onPull(pullTo(drag.x, drag.y, getKnots()));
  });

  const letGo = (event) => {
    if (event.pointerId !== drag?.id) return;
    const { x, y } = drag;
    drag = null;
    if (!canPull()) return; // the round was won, or started over, while they held on
    if (event.type === 'pointercancel' || Math.abs(x) < SMALLEST_PULL) onPull(null);
    else onLetGo(pullTo(x, y, getKnots()));
  };
  addEventListener('pointerup', letGo);
  addEventListener('pointercancel', letGo);

  grab.addEventListener('keydown', (event) => {
    const moves = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };
    const isLettingGo = event.key === ' ' || event.key === 'Enter';
    if (!isLettingGo && !moves[event.key]) return;
    event.preventDefault();
    if (!canPull() || drag || (isLettingGo && event.repeat)) return;
    keys ??= { x: -130, y: 80 };
    if (isLettingGo) {
      if (Math.abs(keys.x) >= SMALLEST_PULL) onLetGo(pullTo(keys.x, keys.y, getKnots()));
      return;
    }
    const [x, y] = moves[event.key];
    keys = { x: Math.max(-176, Math.min(176, keys.x + x)), y: Math.max(-20, Math.min(230, keys.y + y)) };
    onPull(pullTo(keys.x, keys.y, getKnots()));
  });
}
