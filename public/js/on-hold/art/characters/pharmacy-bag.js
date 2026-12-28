// The pharmacy bag: here, but under a different name.
import { bobbing, box, cheeks, darker, eyes, flying, line, mouth, PAPER_LINES, shape, words } from '../parts.js';

export default {
  bodyColors: ['#E3B27A', '#FFFFFF', '#9FD8C4', '#F4B6CB'],
  draw: (body) =>
    bobbing(`
      ${shape('M40 52L52 40L64 52L76 40L88 52L100 40L112 52L124 40L136 52L148 40L160 52L166 170Q166 180 156 180H44Q34 180 34 170Z', body)}
      ${eyes(74, 120, 106, 20, darker(body, 0.12))}
      ${mouth(98, 150, 15, 12)}
      ${cheeks(50, 144, 132)}
      ${flying(
        'translate(16px,-26px) rotate(26deg)',
        box(122, 20, 46, 66, 3, '#fff') +
          words('Rx', 145, 46, 21, '#E8425A') +
          line('M131 58h28M131 69h20', 4, PAPER_LINES),
      )}`),
};
