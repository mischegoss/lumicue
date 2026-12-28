/* The shredder: pulls a card in, cuts it into strips, and shakes the whole time. */
import { lookToward, place, setWorried } from './card-view.js';
import { game } from './game-state.js';
import { clamp, randomBetween, replayClass } from './helpers.js';
import { layout } from './layout.js';
import { page } from './page.js';

const STRIP_COUNT = 13;
const STRAIGHTEN_TIME = 150; // how long a crooked card takes to line up, in milliseconds

/** Shreds the card on the table, then calls "onDone". */
export function shredCard(onDone) {
  const { card } = game;
  setWorried(true);
  lookToward(0, 8);
  card.element.classList.remove('is-waiting', 'is-popping-up', 'is-top');
  page.shredder.classList.add('is-munching');

  game.shredding = {
    card,
    strips: cutStrips(card),
    pulledTo: 0, // where the player's finger has dragged the card
    startX: card.x,
    startTurn: card.turn,
    age: 0,
    sinceBuzz: 0,
    lastTime: performance.now(),
    onDone,
  };
  requestAnimationFrame(step);
}

/** Each strip is a full copy of the card, with all but one thin slice hidden. */
function cutStrips(card) {
  const width = layout.cardWidth / STRIP_COUNT;
  return Array.from({ length: STRIP_COUNT }, (_, i) => {
    const element = document.createElement('div');
    element.className = 'strip';
    element.style.width = `${width - 1.5}px`;
    const slice = card.element.cloneNode(true);
    slice.style.transform = `translateX(${-i * width}px)`;
    element.append(slice);
    page.output.insertBefore(element, page.noodles);
    return {
      element,
      slice,
      x: layout.cardX + i * width,
      lean: randomBetween(-9, 9),
      wiggle: randomBetween(0.5, 1.4),
      fallTime: 420 + randomBetween(0, 200),
    };
  });
}

function step(now) {
  const run = game.shredding;
  if (!run) return;
  const elapsed = Math.min(34, now - run.lastTime);
  run.lastTime = now;
  run.age += elapsed;

  feedCard(run, now, elapsed);
  wiggleStrips(run, now);
  buzzPhone(run, elapsed);

  const swallowed = run.card.y >= layout.slotY + 18;
  if (swallowed) finish(run);
  else requestAnimationFrame(step);
}

function feedCard({ card, pulledTo, startX, startTurn, age }, now, elapsed) {
  // Quick until the card reaches the slot, then a steady chew.
  const reachedSlot = card.y + layout.cardHeight >= layout.slotY + 4;
  const speed = reachedSlot ? layout.cardHeight / 760 : 1.5;
  let y = card.y + speed * elapsed;
  if (game.drag && pulledTo > y) y = Math.min(pulledTo, card.y + elapsed * 2.6);

  const straightened = clamp(age / STRAIGHTEN_TIME, 0, 1);
  card.y = y;
  card.x = startX + (layout.cardX - startX) * straightened;
  card.turn = startTurn * (1 - straightened);

  const shake = Math.sin(now / 17) * 1.6;
  place(card.element, card.x + shake, card.y, card.turn + Math.sin(now / 23) * 0.5);
  lookToward(Math.sin(now / 60) * 6, 6, card.element);
}

function wiggleStrips({ card, strips }, now) {
  const hanging = clamp((card.y + layout.cardHeight - layout.outputY) / 130, 0, 1);
  strips.forEach(({ element, slice, x, lean, wiggle }, i) => {
    const sway = Math.sin((now / 90) * wiggle + i) * 5 * hanging;
    place(element, x + sway, card.y - layout.outputY, lean * 0.35 * hanging);
    lookToward(Math.sin(now / 60) * 6, 6, slice);
  });
}

function buzzPhone(run, elapsed) {
  run.sinceBuzz += elapsed;
  if (run.sinceBuzz < 90) return;
  run.sinceBuzz = 0;
  navigator.vibrate?.(8);
}

function finish({ card, strips, onDone }) {
  game.shredding = null;
  game.drag = null;
  game.card = null;
  card.element.remove();
  page.shredder.classList.remove('is-munching');
  replayClass(page.shredder, 'is-gulping');

  strips.forEach(({ element, lean, fallTime }) => {
    const from = element.style.transform;
    const fallen = `${from} translateY(${layout.screenHeight}px) rotate(${lean * 3}deg)`;
    element.animate([{ transform: from }, { transform: fallen }], {
      duration: fallTime,
      easing: 'ease-in',
      fill: 'forwards',
    }).onfinish = () => element.remove();
  });
  onDone();
}
