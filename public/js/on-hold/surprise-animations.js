/*
 * How each surprise moves. There is one function per kind in on-hold-cord/rewards.js,
 * and the names must match. The pictures are in art/surprise-art.js.
 */
import { SURPRISE_ART } from './art/surprise-art.js';
import { randomBetween } from './helpers.js';
import { layout } from './layout.js';
import { page } from './page.js';

const CONFETTI_COLORS = ['#FFE14D', '#FF7FA8', '#7BE3A0', '#8FD8FF', '#fff', '#FF8A1F'];

const middle = () => layout.screenWidth / 2;
const playWidth = () => Math.min(layout.screenWidth, 430);

/** Flies over everything, then goes away. */
function addFlyer(name, width) {
  return addPicture(name, width, page.effects);
}

/** Lands on the noodle pile and stays there. */
function addToPile(name, width) {
  const element = addPicture(name, width, page.output);
  element.className = 'on-the-pile';
  return element;
}

function addPicture(name, width, parent) {
  const element = document.createElement('div');
  element.innerHTML = SURPRISE_ART[name];
  element.style.width = `${width}px`;
  parent.append(element);
  return element;
}

const animate = (element, frames, duration, options = {}) =>
  element.animate(frames, { duration, fill: 'both', ...options });

function animateThenRemove(element, frames, duration, options) {
  animate(element, frames, duration, options).onfinish = () => element.remove();
}

export const SURPRISE_ANIMATIONS = {
  /** Two slices pop up, then fall off the bottom of the screen. */
  toast() {
    const width = playWidth() * 0.3;
    [-1, 1].forEach((side, i) => {
      const x = middle() + side * playWidth() * 0.19 - width / 2;
      const top = layout.slotY - layout.cardHeight * 0.86;
      const frames = [
        { transform: `translate(${x}px,${layout.slotY}px)`, easing: 'cubic-bezier(.1,.7,.4,1)' },
        {
          transform: `translate(${x + side * 12}px,${top}px) rotate(${side * 170}deg)`,
          offset: 0.45,
          easing: 'cubic-bezier(.6,0,.9,.5)',
        },
        { transform: `translate(${x + side * 36}px,${layout.screenHeight + 90}px) rotate(${side * 360}deg)` },
      ];
      animateThenRemove(addFlyer('toast', width), frames, 1250, { delay: i * 90 });
    });
  },

  /** Five ducks drop in, one after another, and bounce. */
  ducks() {
    const width = playWidth() * 0.17;
    for (let i = 0; i < 5; i++) {
      const x = middle() + (i - 2) * playWidth() * 0.18 - width / 2;
      const y = layout.outputHeight - width - (i % 2) * 9;
      const frames = [
        { transform: `translate(${x}px,${-width}px) rotate(-20deg)`, easing: 'ease-in' },
        { transform: `translate(${x}px,${y}px) rotate(8deg)`, offset: 0.5, easing: 'ease-out' },
        { transform: `translate(${x}px,${y - 26}px) rotate(-8deg)`, offset: 0.72, easing: 'ease-in' },
        { transform: `translate(${x}px,${y}px)` },
      ];
      animate(addToPile('duck', width), frames, 720, { delay: i * 95 });
    }
  },

  /** The cat lands with a squish. */
  cat() {
    const width = Math.min(playWidth() * 0.3, layout.outputHeight * 0.86);
    const x = middle() + randomBetween(-0.25, 0.1) * playWidth() - width * 0.3;
    const y = layout.outputHeight - width * 0.86;
    const frames = [
      { transform: `translate(${x}px,${-width}px)`, easing: 'ease-in' },
      { transform: `translate(${x}px,${y + 8}px) scale(1.12,.8)`, offset: 0.6 },
      { transform: `translate(${x}px,${y}px)` },
    ];
    animate(addToPile('cat', width), frames, 560);
  },

  /** The clock flaps up and away in a wavy line. */
  flyingClock() {
    const width = playWidth() * 0.42;
    const steps = 8;
    const frames = Array.from({ length: steps + 1 }, (_, i) => {
      const progress = i / steps;
      const x = middle() - width / 2 + Math.sin(progress * 9) * playWidth() * 0.24;
      const y = layout.slotY - progress * (layout.slotY + width);
      return { transform: `translate(${x}px,${y}px) rotate(${i % 2 ? 9 : -9}deg) scaleY(${i % 2 ? 1 : 0.92})` };
    });
    animateThenRemove(addFlyer('flyingClock', width), frames, 1700);
  },

  /** The snail slides in. That is as fast as it goes. */
  snail() {
    const width = playWidth() * 0.3;
    const y = layout.outputHeight - width * 0.72 - 4;
    const frames = [
      { transform: `translate(${-width}px,${y}px)` },
      { transform: `translate(${playWidth() * 0.12}px,${y}px)` },
    ];
    animate(addToPile('snail', width), frames, 1300);
  },

  /** The paper plane does a loop, then leaves to the right. */
  plane() {
    const width = playWidth() * 0.32;
    const at = (x, up, turn, offset) => ({
      transform: `translate(${x}px,${layout.slotY - layout.cardHeight * up}px) rotate(${turn}deg)`,
      offset,
    });
    const frames = [
      at(middle() - width / 2, 0, -60, 0),
      at(middle() + playWidth() * 0.12, 0.55, -30, 0.22),
      at(middle() - playWidth() * 0.1, 1, -160, 0.42),
      at(middle() - playWidth() * 0.46, 0.6, -280, 0.6),
      at(middle() - playWidth() * 0.1, 0.36, -375, 0.76),
      at(layout.screenWidth + width, 1.1, -395, 1),
    ];
    animateThenRemove(addFlyer('plane', width), frames, 1700, { easing: 'linear' });
  },

  /** Seventy bits of paper go up and flutter down. */
  confetti() {
    for (let i = 0; i < 70; i++) {
      const size = randomBetween(9, 17);
      const side = randomBetween(-1, 1);
      const startX = middle() + side * playWidth() * 0.36;
      const endX = startX + side * layout.screenWidth * 0.5 + randomBetween(-30, 30);
      const peakY = layout.slotY - randomBetween(0.45, 1.15) * layout.slotY;

      const element = document.createElement('div');
      element.style.width = `${size}px`;
      element.style.height = `${size * randomBetween(0.5, 1)}px`;
      element.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      element.style.borderRadius = i % 3 ? '3px' : '50px';
      page.effects.append(element);

      const frames = [
        { transform: `translate(${startX}px,${layout.slotY}px)`, easing: 'cubic-bezier(.1,.8,.4,1)' },
        {
          transform: `translate(${(startX + endX) / 2}px,${peakY}px) rotate(${randomBetween(200, 500)}deg)`,
          offset: 0.35,
          easing: 'cubic-bezier(.5,0,.9,.6)',
        },
        {
          transform: `translate(${endX}px,${layout.screenHeight + 30}px) rotate(${randomBetween(500, 1200)}deg)`,
        },
      ];
      animateThenRemove(element, frames, randomBetween(1300, 2100), { delay: randomBetween(0, 90) });
    }
  },
};
