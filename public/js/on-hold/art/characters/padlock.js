// The padlock: guards your password. From you.
import { bobbing, box, cheeks, darker, eyes, flying, line, mouth } from '../parts.js';

const SHACKLE = 'M62 92V58a38 38 0 0 1 76 0V92';

export default {
  bodyColors: ['#FFC94D', '#FF8FB1', '#7FC8F8', '#9BE38A'],
  draw: (body) =>
    bobbing(`
      ${flying('translate(16px,-20px) rotate(20deg)', line(SHACKLE, 23) + line(SHACKLE, 14, '#C9C3E6'))}
      ${box(36, 78, 128, 102, 20, body)}
      ${eyes(76, 124, 112, 20, darker(body, 0.14))}
      ${mouth(100, 154, 15, 12)}
      ${cheeks(54, 146, 138)}`),
};
