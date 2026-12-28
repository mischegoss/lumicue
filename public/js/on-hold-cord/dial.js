/*
 * The big finish: a giant rotary phone with your code lit up on the dial.
 * One spin, any direction, and the numbers go flying. A tap or the Enter key works too.
 * Everything is drawn in game units: 400 wide, and bigger y is lower.
 */
import { page } from '../on-hold/page.js';

const INK = '#1D1147';
const TOP = 330; // where the picture starts
const HEIGHT = 420;
const MIDDLE = { x: 200, y: 566 }; // of the dial
const RING = 104; // from the middle to each finger hole
const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
/** Where each number is, in degrees. As on a real one: 1 is by the finger stop, then backwards around to 0. */
const angleFor = (number) => 360 - NUMBERS.indexOf(number) * 30;
const ENOUGH = 60; // degrees. Turn it this far and it takes off without waiting for you to let go.
const FIRST_THROW = 520; // milliseconds into the spin
const THROW_EVERY = 190;
const HINT_TIME = 3000;

const outline = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;
const radians = (degrees) => (degrees * Math.PI) / 180;
const spotOn = (degrees, far = RING) => ({
  x: MIDDLE.x + Math.cos(radians(degrees)) * far,
  y: MIDDLE.y + Math.sin(radians(degrees)) * far,
});
const isCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (time) => new Promise((done) => setTimeout(done, time));

/** Every hole has its number. The ones in your code light up, in order. */
function drawHole(number, code) {
  const { x, y } = spotOn(angleFor(number));
  const draw = (fill, ink, size) => `<circle cx="${x}" cy="${y}" r="24" fill="${fill}" ${outline}/>
    <text x="${x}" y="${y + size * 0.37}" font-size="${size}" text-anchor="middle" fill="${ink}">${number}</text>`;
  const place = code.indexOf(number);
  const plain = draw('#C95F00', '#FFC27A', 27);
  return place < 0 ? plain : `${plain}<g class="dial-number" data-place="${place}" style="--n:${place}">${draw('#FFF3CF', INK, 40)}</g>`;
}

const drawPhone = (code) => `<svg viewBox="0 ${TOP} 400 ${HEIGHT}" aria-hidden="true">
  <path d="M112 404V376H140V404M260 404V376H288V404" fill="#FFE14D" ${outline}/>
  <path d="M66 412Q70 396 88 396H312Q330 396 334 412L380 706Q384 744 348 744H52Q16 744 20 706Z" fill="#E8425A" ${outline}/>
  <path d="M34 340H366Q384 340 384 360L380 394Q378 408 362 408H318Q304 408 302 394L300 378H100L98 394Q96 408 82 408H38Q22 408 20 394L16 360Q16 340 34 340Z" fill="#E8425A" ${outline}/>
  <circle cx="${MIDDLE.x}" cy="${MIDDLE.y}" r="146" fill="#FFF3CF" ${outline}/>
  <g id="dial-wheel">
    <circle cx="${MIDDLE.x}" cy="${MIDDLE.y}" r="136" fill="#FFE14D" ${outline}/>
    ${NUMBERS.map((number) => drawHole(number, code)).join('')}
    <circle cx="${MIDDLE.x}" cy="${MIDDLE.y}" r="60" fill="#FF8A1F" ${outline}/>
    <circle cx="${MIDDLE.x}" cy="${MIDDLE.y}" r="38" fill="#fff" ${outline}/>
  </g>
  <path d="M302 668L262 628" stroke="${INK}" stroke-width="19" stroke-linecap="round"/>
  <path d="M302 668L262 628" stroke="#C9C3E6" stroke-width="9" stroke-linecap="round"/>
</svg>`;

/**
 *   canSpin()   is it ready to be spun?
 *   toScreen    turns a spot in the game into a spot on the screen
 *   onSpin()    it has been spun. This happens once.
 */
export function createDial(code, { canSpin, toScreen, onSpin }) {
  const element = document.createElement('button');
  element.id = 'dial';
  element.setAttribute('aria-label', 'The dial. Press Enter to spin it.');
  element.innerHTML = drawPhone(code);
  const wheel = element.querySelector('#dial-wheel');
  let angle = 0;
  let turned = 0; // how far the player has turned it
  let finger = null;
  let isSpun = false;
  let direction = 1;

  const turnTo = (degrees) => {
    angle = degrees;
    wheel.setAttribute('transform', `rotate(${angle} ${MIDDLE.x} ${MIDDLE.y})`);
  };
  const takeOff = () => {
    if (isSpun || !canSpin()) return;
    isSpun = true;
    finger = null;
    direction = turned < 0 ? -1 : 1;
    onSpin();
  };
  const angleOf = ({ clientX, clientY }) => {
    const middle = toScreen(MIDDLE.x, MIDDLE.y);
    return (Math.atan2(clientY - middle.y, clientX - middle.x) * 180) / Math.PI;
  };

  element.addEventListener('pointerdown', (event) => {
    if (isSpun || finger || !canSpin()) return;
    event.preventDefault();
    try {
      element.setPointerCapture(event.pointerId);
    } catch {
      // Some browsers refuse this. Spinning still works.
    }
    finger = { id: event.pointerId, at: angleOf(event) };
    turned = 0;
    turnTo(0);
  });
  element.addEventListener('pointermove', (event) => {
    if (event.pointerId !== finger?.id) return;
    const at = angleOf(event);
    const step = ((at - finger.at + 540) % 360) - 180; // the short way around
    finger.at = at;
    turned += step;
    turnTo(angle + step);
    if (Math.abs(turned) > ENOUGH) takeOff();
  });
  element.addEventListener('pointerup', (event) => {
    if (event.pointerId === finger?.id) takeOff();
  });
  element.addEventListener('pointercancel', () => {
    finger = null;
  });
  element.addEventListener('click', takeOff); // the Enter key and screen readers

  /** Throws one number off the dial, the way it was already going. */
  const throwNumber = (i, scale) => {
    element.querySelector(`[data-place="${i}"]`).style.display = 'none';
    const degrees = angleFor(code[i]) + angle;
    const spot = spotOn(degrees);
    const from = toScreen(spot.x, spot.y);
    const heading = radians(degrees + direction * 50);
    const far = Math.max(innerWidth, innerHeight) * 1.1;
    const number = document.createElement('div');
    number.className = 'flying-number';
    number.textContent = code[i];
    number.style.fontSize = `${90 * scale}px`;
    page.effects.append(number);
    number.animate(
      [
        { transform: `translate(${from.x}px,${from.y}px) translate(-50%,-50%) scale(.5)` },
        {
          transform: `translate(${from.x + Math.cos(heading) * far}px,${from.y + Math.sin(heading) * far}px) translate(-50%,-50%) scale(2.6) rotate(${direction * 540}deg)`,
        },
      ],
      { duration: 950, easing: 'cubic-bezier(.2,.5,.6,1)', fill: 'both' },
    ).onfinish = () => number.remove();
    navigator.vibrate?.(30);
  };

  return {
    element,

    place({ scale, left, top }) {
      Object.assign(element.style, {
        left: `${left}px`,
        top: `${top + TOP * scale}px`,
        width: `${400 * scale}px`,
        height: `${HEIGHT * scale}px`,
      });
    },

    /** The demo hand turns it a little, over and over. Gives back where the hand goes, or nothing. */
    hint(time) {
      if (finger || isSpun) return null;
      const progress = (time % HINT_TIME) / HINT_TIME;
      const isTurning = progress < 0.6;
      const amount = isTurning ? 1 - (1 - progress / 0.6) ** 2 : Math.max(0, 1 - (progress - 0.6) / 0.25);
      turnTo(amount * 110);
      return isTurning ? spotOn(amount * 110) : null;
    },

    /** Round and round, faster and faster, until every number has flown off. */
    async whirl(scale) {
      if (isCalm()) {
        await wait(500);
        return;
      }
      const startedAt = performance.now();
      let last = startedAt;
      let thrown = 0;
      await new Promise((done) => {
        const step = (now) => {
          if (!element.isConnected) {
            done();
            return;
          }
          const time = now - startedAt;
          turnTo(angle + direction * (now - last) * (0.35 + Math.min(1, time / 1200) * 1.5));
          last = now;
          if (thrown < code.length && time > FIRST_THROW + thrown * THROW_EVERY) {
            throwNumber(thrown, scale);
            thrown += 1;
          }
          if (time > FIRST_THROW + code.length * THROW_EVERY + 150) done();
          else requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    },
  };
}
