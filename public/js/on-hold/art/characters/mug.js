// The coffee mug: on a break. It is always on a break.
import { bobbing, box, cheeks, darker, eyes, flying, INK, line, mouth } from '../parts.js';

const HANDLE = 'M146 92h16a22 22 0 0 1 0 50h-16';

export default {
  bodyColors: ['#5B9DF0', '#FF8A7A', '#FFD25E', '#63C9A0'],
  draw: (body) =>
    bobbing(`
      ${flying('translateY(-14px) scale(1.2)', line('M74 44q-10-10 0-20t0-18M100 44q-10-10 0-20t0-18M126 44q-10-10 0-20t0-18', 6))}
      ${line(HANDLE, 22)}${line(HANDLE, 13, body)}
      ${box(38, 58, 112, 122, 20, body)}
      <ellipse cx="94" cy="62" rx="54" ry="13" fill="#6B3A1E" stroke="${INK}" stroke-width="4"/>
      ${eyes(72, 118, 108, 20, darker(body, 0.16))}
      ${mouth(95, 150, 15, 12)}
      ${cheeks(52, 138, 132)}`),
};
