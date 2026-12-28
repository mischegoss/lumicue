/*
 * The nonsense. Win a number and you get that many of these, all different.
 * Smash the code at the end and you get all of them at once.
 * To add one: a name and a drawing. Keep at least nine.
 */
import { SURPRISE_ART } from '../on-hold/art/surprise-art.js';

const INK = '#1D1147';
const eyes = (x1, x2, y) => `<circle cx="${x1}" cy="${y}" r="5" fill="${INK}"/><circle cx="${x2}" cy="${y}" r="5" fill="${INK}"/>`;

export const THINGS = {
  duck: SURPRISE_ART.duck,
  cat: SURPRISE_ART.cat,
  toast: SURPRISE_ART.toast,
  plane: SURPRISE_ART.plane,
  clock: SURPRISE_ART.flyingClock,
  snail: SURPRISE_ART.snail,
  nap: `<svg viewBox="0 0 110 90">
      <path d="M12 26Q4 12 20 14Q55 22 90 14Q106 12 98 26Q92 48 98 68Q106 84 90 80Q55 72 20 80Q4 84 12 68Q18 48 12 26Z" fill="#8FD8FF" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M32 44q7 7 14 0M64 44q7 7 14 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M48 58q7 6 14 0" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`,
  coffee: `<svg viewBox="0 0 100 100">
      <path d="M34 24q-8-8 0-16M54 24q-8-8 0-16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
      <path d="M72 46h8q14 2 12 16t-20 14" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
      <path d="M72 46h8q14 2 12 16t-20 14" fill="none" stroke="#FF7FA8" stroke-width="5" stroke-linecap="round"/>
      <path d="M12 32H76V78Q76 94 60 94H28Q12 94 12 78Z" fill="#FF7FA8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      ${eyes(33, 55, 56)}<path d="M36 68q8 9 16 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </svg>`,
  door: `<svg viewBox="0 0 90 110">
      <rect x="12" y="6" width="66" height="98" rx="5" fill="#7BE3A0" stroke="${INK}" stroke-width="6"/>
      <rect x="24" y="18" width="42" height="26" rx="4" fill="#C9F5D8" stroke="${INK}" stroke-width="4"/>
      ${eyes(36, 54, 31)}
      <path d="M36 58q9 8 18 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="66" cy="66" r="6" fill="#FFE14D" stroke="${INK}" stroke-width="4"/>
    </svg>`,
  banana: `<svg viewBox="0 0 100 100">
      <path d="M78 10L88 16Q100 74 44 90Q16 96 8 78Q60 80 72 22Z" fill="#FFE14D" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      ${eyes(56, 74, 56)}<path d="M54 68q8 6 14-2" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`,
  sock: `<svg viewBox="0 0 100 100">
      <path d="M34 8H74V52Q74 60 66 66L40 88Q24 98 12 84T20 60L34 48Z" fill="#7BE3A0" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M35 24H73" stroke="#fff" stroke-width="9"/><path d="M34 8H74V18H34Z" fill="#FF7FA8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      ${eyes(46, 63, 44)}<path d="M48 56q7 6 13 0" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`,
  cactus: `<svg viewBox="0 0 100 100">
      <path d="M36 74V54H26Q14 54 14 42V34q6-8 12 0v8H36V24Q36 8 50 8T64 24V48H74V40q6-8 12 0v8Q86 60 74 60H64V74Z" fill="#4FCB7B" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M28 72H72L66 94H34Z" fill="#FF8A1F" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      ${eyes(43, 58, 34)}<path d="M44 46q6 6 12 0" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`,
  fish: `<svg viewBox="0 0 110 80">
      <path d="M74 40L102 14V66Z" fill="#FF8A1F" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M6 40Q26 8 58 14T84 40Q80 60 56 66T6 40Z" fill="#8FD8FF" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      ${eyes(28, 46, 34)}<path d="M28 50q9 6 18 0" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`,
};
