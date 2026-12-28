/*
 * What you win. One per round, picked at random, and never the same one twice in a call.
 * They are all things you deserve and never get. To add one: a name, what it says, and a drawing.
 */
import { SURPRISE_ART } from '../on-hold/art/surprise-art.js';

const INK = '#1D1147';
const eyes = (x1, x2, y) => `<circle cx="${x1}" cy="${y}" r="5" fill="${INK}"/><circle cx="${x2}" cy="${y}" r="5" fill="${INK}"/>`;

export const PRIZES = {
  duck: { text: 'You won a duck! A very good listener!', art: SURPRISE_ART.duck },
  cat: { text: 'You won a cat! It hung up on them!', art: SURPRISE_ART.cat },
  toast: { text: 'You won toast! Finally, lunch!', art: SURPRISE_ART.toast },
  plane: { text: 'You won a vacation! It’s paper!', art: SURPRISE_ART.plane },
  clock: { text: 'You won an hour back! Go sit down!', art: SURPRISE_ART.flyingClock },
  snail: { text: 'You won a snail! Faster than hold!', art: SURPRISE_ART.snail },
  nap: {
    text: 'You won a nap! A whole one!',
    art: `<svg viewBox="0 0 110 90">
      <path d="M12 26Q4 12 20 14Q55 22 90 14Q106 12 98 26Q92 48 98 68Q106 84 90 80Q55 72 20 80Q4 84 12 68Q18 48 12 26Z" fill="#8FD8FF" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M32 44q7 7 14 0M64 44q7 7 14 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M48 58q7 6 14 0" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`,
  },
  coffee: {
    text: 'You won coffee! It’s still hot!',
    art: `<svg viewBox="0 0 100 100">
      <path d="M34 24q-8-8 0-16M54 24q-8-8 0-16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
      <path d="M72 46h8q14 2 12 16t-20 14" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
      <path d="M72 46h8q14 2 12 16t-20 14" fill="none" stroke="#FF7FA8" stroke-width="5" stroke-linecap="round"/>
      <path d="M12 32H76V78Q76 94 60 94H28Q12 94 12 78Z" fill="#FF7FA8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      ${eyes(33, 55, 56)}<path d="M36 68q8 9 16 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </svg>`,
  },
  door: {
    text: 'You won a bathroom door! It LOCKS!',
    art: `<svg viewBox="0 0 90 110">
      <rect x="12" y="6" width="66" height="98" rx="5" fill="#7BE3A0" stroke="${INK}" stroke-width="6"/>
      <rect x="24" y="18" width="42" height="26" rx="4" fill="#C9F5D8" stroke="${INK}" stroke-width="4"/>
      ${eyes(36, 54, 31)}
      <path d="M36 58q9 8 18 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="66" cy="66" r="6" fill="#FFE14D" stroke="${INK}" stroke-width="4"/>
    </svg>`,
  },
};
