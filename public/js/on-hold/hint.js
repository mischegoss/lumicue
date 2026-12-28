/* The hint: a hand shows you how to pull the card down. The card does not like it. */
import { lookToward, place, setWorried } from './card-view.js';
import { game } from './game-state.js';
import { layout } from './layout.js';
import { page } from './page.js';

const FIRST_CARD_DELAY = 650;
const LATER_CARD_DELAY = 4500;
const LOOP = 1900; // one full "pull down" takes this long. All times are milliseconds.

let timer = 0;
let frame = 0;

const isBusy = () => !game.card || game.shredding || game.drag;

/** Shows the hint soon, unless the player gets going first. */
export function scheduleHint() {
  cancelHint();
  if (!isBusy()) timer = setTimeout(playHint, game.turn === 0 ? FIRST_CARD_DELAY : LATER_CARD_DELAY);
}

export function cancelHint() {
  clearTimeout(timer);
  cancelAnimationFrame(frame);
  page.hintHand.classList.remove('is-showing');
}

/** How far down the card is at this point in the loop: 0 is resting, 1 is all the way. */
function pullAmount(progress) {
  if (progress < 0.18) return 0;
  if (progress < 0.55) return 1 - (1 - (progress - 0.18) / 0.37) ** 3; // fast, then easing off
  return progress < 0.72 ? 1 : 0;
}

function playHint() {
  if (isBusy()) return;
  const card = game.card;
  const startedAt = performance.now();
  const reach = Math.min(64, layout.slotY - layout.cardY - layout.cardHeight + 16);
  card.element.classList.remove('is-popping-up');

  function step(now) {
    if (game.card !== card || isBusy()) return cancelHint();
    const progress = ((now - startedAt) % LOOP) / LOOP;
    const pull = pullAmount(progress);

    card.y = layout.cardY + pull * reach;
    place(card.element, card.x, card.y, 0);
    setWorried(pull > 0.45);
    lookToward(0, pull * 7);

    const handPull = progress < 0.72 ? pull : 1;
    const handX = layout.screenWidth / 2 - 22 + layout.cardWidth * 0.36;
    const handY = layout.cardY + layout.cardHeight * 0.48 + handPull * (reach + 70);
    const handIsUp = progress < 0.1 || progress > 0.74;
    page.hintHand.classList.toggle('is-showing', progress < 0.74);
    page.hintHand.style.transform = `translate(${handX}px,${handY}px) scale(${handIsUp ? 1.15 : 1})`;
    frame = requestAnimationFrame(step);
  }
  step(startedAt);
}
