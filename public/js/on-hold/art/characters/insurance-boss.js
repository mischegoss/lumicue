// The insurance boss: big mustache, bigger "NO" hat.
import { bobbing, calm, cheeks, dot, eyes, flying, line, mouth, shape, words } from '../parts.js';

export default {
  bodyColors: ['#5FD6C4', '#A9BCEB', '#C3A6F5', '#B6E36B'],
  draw: (body) =>
    bobbing(`
      ${shape('M48 70Q46 40 100 40T152 70L160 130Q160 178 100 178T40 130Z', body)}
      ${dot(38, 104, 13, body)}${dot(162, 104, 13, body)}
      ${flying(
        'translate(8px,-20px) rotate(16deg)',
        shape('M66 44Q64 10 100 10T134 44Z', '#E8425A') +
          shape('M46 46Q100 34 154 46Q156 54 146 54Q100 44 54 54Q44 54 46 46Z', '#E8425A') +
          words('NO', 100, 37, 19, '#fff'),
      )}
      ${eyes(76, 124, 88, 20, body)}
      ${calm(line('M56 66q18-10 36 0M108 62q18-14 36-2', 7))}
      ${cheeks(52, 148, 116)}
      <ellipse cx="100" cy="112" rx="15" ry="11" fill="#FF9BB0" stroke="#1D1147" stroke-width="4"/>
      ${mouth(100, 158, 15, 13)}
      ${flying(
        'translateY(5px) scale(1.16,.8) rotate(-5deg)',
        shape(
          'M100 124C82 118 64 130 46 146C32 156 16 146 22 132C8 146 18 168 42 164C66 160 88 146 100 138C112 146 134 160 158 164C182 168 192 146 178 132C184 146 168 156 154 146C136 130 118 118 100 124Z',
          '#6B3A1E',
        ),
      )}`),
};
