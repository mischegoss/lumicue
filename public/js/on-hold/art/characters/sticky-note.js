// The sticky note: the password was on it. It has been under the desk for a month.
import { bobbing, cheeks, eyes, flying, line, mouth, shape } from '../parts.js';

export default {
  bodyColors: ['#FFE97A', '#FFB3D1', '#B6F0C2', '#BFE3F7'],
  draw: (body) =>
    bobbing(`
      ${shape('M30 26H170V140L132 178H30Z', body)}
      ${flying('translate(8px,8px) rotate(-14deg)', shape('M170 140H132V178Z', '#fff'))}
      ${line('M50 46h84M50 60h52', 5, '#1D114766')}
      ${eyes(78, 124, 94, 19, body)}
      ${mouth(100, 134, 15, 12)}
      ${cheeks(58, 146, 122)}`),
};
