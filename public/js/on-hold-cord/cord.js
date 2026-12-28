/* The phone on its curly cord: pulling it back, and drawing it. */
import { HOOK, pullTo, REST, SMALLEST_PULL } from './physics.js';

const byId = (id) => document.getElementById(id);
const CURLS = 9;

/** Draws the phone at a spot. The cord is curly when short and nearly straight when stretched. */
export function drawPhone(x, y) {
  const across = x - HOOK.x;
  const down = y - HOOK.y;
  const length = Math.hypot(across, down) || 1;
  const turn = (Math.atan2(-across, down) * 180) / Math.PI;
  byId('handset').setAttribute('transform', `translate(${x} ${y}) rotate(${turn})`);

  const curl = Math.max(2.5, 13 - length / 28);
  const steps = CURLS * 8;
  let path = '';
  for (let i = 0; i <= steps; i++) {
    const along = i / steps;
    const angle = along * CURLS * Math.PI * 2;
    const side = Math.sin(angle) * curl * Math.min(1, along * 8, (1 - along) * 8);
    const loop = Math.cos(angle) * curl * 0.3 * Math.min(1, along * 8, (1 - along) * 8);
    const distance = along * (length - 12) + loop;
    const px = HOOK.x + (across * distance - down * side) / length;
    const py = HOOK.y + (down * distance + across * side) / length;
    path += `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  byId('cord').setAttribute('d', path);
  byId('cord-ink').setAttribute('d', path);
}

/**
 * Listens for one finger, the mouse, or the keyboard.
 *   canPull()     is it the player's turn?
 *   getScale()    how much the picture is zoomed
 *   onPull(spot)  the phone is being held at this spot ("null" means they changed their mind)
 *   onLetGo(spot)
 */
export function listenForPulls({ canPull, getScale, onPull, onLetGo }) {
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
    if (event.pointerId !== drag?.id) return;
    drag.x = (event.clientX - drag.startX) / getScale();
    drag.y = (event.clientY - drag.startY) / getScale();
    onPull(pullTo(drag.x, drag.y));
  });

  const letGo = (event) => {
    if (event.pointerId !== drag?.id) return;
    const { x, y } = drag;
    drag = null;
    if (event.type === 'pointercancel' || Math.abs(x) < SMALLEST_PULL) onPull(null);
    else onLetGo(pullTo(x, y));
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
      if (Math.abs(keys.x) >= SMALLEST_PULL) onLetGo(pullTo(keys.x, keys.y));
      return;
    }
    const [x, y] = moves[event.key];
    keys = { x: Math.max(-176, Math.min(176, keys.x + x)), y: Math.max(-20, Math.min(230, keys.y + y)) };
    onPull(pullTo(keys.x, keys.y));
  });
}
