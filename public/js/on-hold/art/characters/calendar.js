// The calendar: the next opening is a surprise.
import { bobbing, box, cheeks, eyes, flying, line, mouth, words } from '../parts.js';

export default {
  bodyColors: ['#E8425A', '#4C8DF0', '#2FB08A', '#F08A3C'],
  draw: (body) =>
    bobbing(`
      ${box(40, 46, 128, 136, 10, '#D9D4EE')}
      ${box(32, 38, 136, 138, 12, '#fff')}
      ${box(32, 38, 136, 36, 12, body)}
      ${line('M66 26v24M134 26v24', 10)}${line('M66 26v24M134 26v24', 4, '#fff')}
      ${eyes(76, 124, 104, 20, '#FFE0E6')}
      ${mouth(100, 146, 16, 12)}
      ${cheeks(54, 146, 128)}
      ${flying(
        'translate(22px,-30px) rotate(38deg)',
        box(134, 128, 48, 48, 4, '#FFE14D') + words('32', 158, 160, 24),
      )}`),
};
