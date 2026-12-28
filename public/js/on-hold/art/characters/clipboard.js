// The clipboard: always has one more form, and a pencil to go with it.
import { bobbing, box, cheeks, dot, eyes, flying, line, mouth, PAPER_LINES, shape } from '../parts.js';

export default {
  bodyColors: ['#B9773F', '#5FA8E8', '#E8697F', '#4DBE93'],
  draw: (body) =>
    bobbing(`
      ${box(36, 32, 128, 148, 12, body)}
      ${box(47, 48, 106, 122, 0, '#fff')}
      ${line('M58 150h48M58 160h34', 4, PAPER_LINES)}
      ${flying(
        'translateY(-20px) rotate(-14deg)',
        shape('M66 50V36Q66 28 76 28H84Q86 12 100 12T116 28H124Q134 28 134 36V50Z', PAPER_LINES) +
          dot(100, 27, 4, '#1D1147'),
      )}
      ${eyes(78, 122, 88, 20, '#DDF7E6')}
      ${mouth(100, 128, 18, 13)}
      ${cheeks(62, 138, 114)}
      ${flying(
        'translate(16px,-44px) rotate(150deg)',
        `<g transform="rotate(24 156 122)">
          ${box(148, 84, 16, 66, 0, '#FFE14D')}
          ${shape('M148 150h16l-8 18z', '#FFD9B0')}
          ${box(148, 74, 16, 13, 4, '#FF7FA8')}
        </g>`,
      )}`),
};
