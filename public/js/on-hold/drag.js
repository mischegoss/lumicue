/* One finger (or mouse): pull the card down, flick it, or just tap it. */
import { lookToward, place, setWorried } from './card-view.js';
import { game } from './game-state.js';
import { clamp } from './helpers.js';
import { cancelHint, scheduleHint } from './hint.js';
import { layout } from './layout.js';
import { page } from './page.js';

/** "onShred" is called when the player has pulled far enough. */
export function listenForDrags(onShred) {
  page.cardArea.addEventListener('pointerdown', pickUp);
  addEventListener('pointermove', (event) => moveCard(event, onShred));
  addEventListener('pointerup', (event) => letGo(event, onShred));
  addEventListener('pointercancel', (event) => letGo(event, onShred));
}

const isThisFinger = (event) => game.drag && event.pointerId === game.drag.pointerId;

function pickUp(event) {
  const { card } = game;
  if (!card || game.shredding || game.drag || !card.element.contains(event.target)) return;
  event.preventDefault();
  cancelHint();
  try {
    page.stage.setPointerCapture(event.pointerId);
  } catch {
    // Some browsers refuse this. Dragging still works.
  }
  card.element.classList.remove('is-popping-up', 'is-waiting');
  game.drag = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    cardX: card.x,
    cardY: card.y,
    farthest: 0, // how far the finger has traveled, to tell a tap from a drag
    speed: 0, // downward, in pixels per millisecond
    lastY: event.clientY,
    lastTime: event.timeStamp,
  };
}

function moveCard(event, onShred) {
  if (!isThisFinger(event)) return;
  const { card, drag } = game;
  const across = event.clientX - drag.startX;
  const down = event.clientY - drag.startY;
  drag.farthest = Math.max(drag.farthest, Math.hypot(across, down));

  const elapsed = event.timeStamp - drag.lastTime;
  if (elapsed > 0) {
    drag.speed = 0.5 * drag.speed + (0.5 * (event.clientY - drag.lastY)) / elapsed;
    drag.lastY = event.clientY;
    drag.lastTime = event.timeStamp;
  }

  // Once the shredder has hold of it, the finger can only hurry it along.
  if (game.shredding) {
    game.shredding.pulledTo = drag.cardY + down;
    return;
  }
  if (!card) return;

  card.x = drag.cardX + across * 0.6;
  card.y = drag.cardY + (down < 0 ? down * 0.3 : down);
  card.turn = clamp(across * 0.05, -9, 9);
  place(card.element, card.x, card.y, card.turn);
  setWorried(down > 14);
  lookToward(clamp(-across * 0.1, -7, 7), clamp(down * 0.12, -7, 8));

  if (card.y + layout.cardHeight > layout.slotY + 16) onShred();
}

function letGo(event, onShred) {
  if (!isThisFinger(event)) return;
  const { drag } = game;
  game.drag = null;
  if (game.shredding || !game.card) return;

  const down = event.clientY - drag.startY;
  const wasTap = drag.farthest < 9;
  const wasPull = down > layout.cardHeight * 0.12;
  const wasFlick = drag.speed > 0.4;
  if (event.type === 'pointerup' && (wasTap || wasPull || wasFlick)) onShred();
  else springBack();
}

function springBack() {
  const { card } = game;
  const from = card.element.style.transform;
  Object.assign(card, { x: layout.cardX, y: layout.cardY, turn: 0 });
  place(card.element, card.x, card.y, 0);
  card.element.animate([{ transform: from }, { transform: card.element.style.transform }], {
    duration: 260,
    easing: 'cubic-bezier(.2,1.8,.5,1)',
  });
  setWorried(false);
  lookToward(0, 0);
  card.element.classList.add('is-waiting');
  scheduleHint();
}
