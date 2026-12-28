// The envelope: it is, in fact, a bill.
import { bobbing, box, cheeks, darker, eyes, flying, line, mouth, PAPER_LINES, shape, words } from '../parts.js';

export default {
  bodyColors: ['#FFF3D6', '#BDE6FF', '#FFC9DC', '#CDEFC0'],
  draw: (body) =>
    bobbing(`
      ${shape('M20 74L100 12L180 74Z', darker(body))}
      ${flying(
        'translate(4px,-22px) rotate(-8deg)',
        box(46, 26, 108, 80, 4, '#fff') +
          words('$', 100, 56, 30, '#0E8A4F') +
          line('M58 40h18M124 40h18', 4, PAPER_LINES),
      )}
      ${box(20, 72, 160, 106, 10, body)}
      ${line('M22 176L70 136M178 176L130 136', 4)}
      ${eyes(76, 124, 104, 20, darker(body, 0.12))}
      ${mouth(100, 145, 15, 12)}
      ${cheeks(50, 150, 128)}`),
};
