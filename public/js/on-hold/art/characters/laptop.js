// The patient portal: a laptop with a pop-up you did not ask for.
import { bobbing, box, cheeks, darker, eyes, flying, line, mouth, shape, words } from '../parts.js';

export default {
  bodyColors: ['#8E9BFF', '#5FD6C4', '#FF9A7A', '#FFD25E'],
  draw: (body) =>
    bobbing(`
      ${box(26, 30, 148, 110, 14, body)}
      ${box(38, 42, 124, 86, 4, '#EAF7FF')}
      ${shape('M16 140H184L196 166Q198 176 186 176H14Q2 176 4 166Z', darker(body))}
      ${line('M40 152h120M34 163h132', 4)}
      ${eyes(76, 124, 80, 18, '#BFE3F7')}
      ${mouth(100, 112, 14, 10)}
      ${cheeks(52, 148, 104)}
      ${flying(
        'translate(10px,-10px) rotate(14deg)',
        box(120, 14, 70, 36, 6, '#fff') + box(120, 14, 70, 11, 5, '#E8425A') + words('OOPS', 155, 44, 16),
      )}`),
};
