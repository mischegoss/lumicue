/*
 * What jumps out when you win a round. If your number is 8, you get 8 of them.
 * To add one: a name, what it says for one, what it says for more ({n} is the number), and a drawing.
 */
import { SURPRISE_ART } from '../on-hold/art/surprise-art.js';

const INK = '#1D1147';
const eyes = (x1, x2, y) => `<circle cx="${x1}" cy="${y}" r="5" fill="${INK}"/><circle cx="${x2}" cy="${y}" r="5" fill="${INK}"/>`;

export const THINGS = {
  duck: { one: '1 duck! It has notes!', many: '{n} ducks! They have notes!', art: SURPRISE_ART.duck },
  cat: { one: '1 cat! It hung up on someone!', many: '{n} cats! They hung up on someone!', art: SURPRISE_ART.cat },
  toast: { one: '1 slice of toast! Finally, lunch!', many: '{n} slices of toast! Finally, lunch!', art: SURPRISE_ART.toast },
  plane: { one: '1 paper plane! Bon voyage!', many: '{n} paper planes! Bon voyage!', art: SURPRISE_ART.plane },
  clock: { one: '1 flying clock! There it goes!', many: '{n} flying clocks! There goes your day!', art: SURPRISE_ART.flyingClock },
  snail: { one: '1 snail! Still faster than hold!', many: '{n} snails! Still faster than hold!', art: SURPRISE_ART.snail },
  nap: {
    one: '1 pillow! Take a nap!', many: '{n} pillows! Take {n} naps!',
    art: `<svg viewBox="0 0 110 90">
      <path d="M12 26Q4 12 20 14Q55 22 90 14Q106 12 98 26Q92 48 98 68Q106 84 90 80Q55 72 20 80Q4 84 12 68Q18 48 12 26Z" fill="#8FD8FF" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M32 44q7 7 14 0M64 44q7 7 14 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M48 58q7 6 14 0" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`,
  },
  coffee: {
    one: '1 coffee! It’s still hot!', many: '{n} coffees! All still hot!',
    art: `<svg viewBox="0 0 100 100">
      <path d="M34 24q-8-8 0-16M54 24q-8-8 0-16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
      <path d="M72 46h8q14 2 12 16t-20 14" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
      <path d="M72 46h8q14 2 12 16t-20 14" fill="none" stroke="#FF7FA8" stroke-width="5" stroke-linecap="round"/>
      <path d="M12 32H76V78Q76 94 60 94H28Q12 94 12 78Z" fill="#FF7FA8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      ${eyes(33, 55, 56)}<path d="M36 68q8 9 16 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </svg>`,
  },
  door: {
    one: '1 bathroom door! It LOCKS!', many: '{n} bathroom doors! They all LOCK!',
    art: `<svg viewBox="0 0 90 110">
      <rect x="12" y="6" width="66" height="98" rx="5" fill="#7BE3A0" stroke="${INK}" stroke-width="6"/>
      <rect x="24" y="18" width="42" height="26" rx="4" fill="#C9F5D8" stroke="${INK}" stroke-width="4"/>
      ${eyes(36, 54, 31)}
      <path d="M36 58q9 8 18 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="66" cy="66" r="6" fill="#FFE14D" stroke="${INK}" stroke-width="4"/>
    </svg>`,
  },
};
