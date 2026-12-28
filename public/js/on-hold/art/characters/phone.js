// The phone: toothy grin, receiver on one side, light on top.
import { bigMouths, bobbing, box, calm, cheeks, darker, dot, eyes, flying, line, shape, worried } from '../parts.js';

export default {
  bodyColors: ['#A9BCEB', '#FFC27A', '#7BE3C8', '#E3A9F0'],
  draw: (body) =>
    bobbing(`
      ${flying('translateY(-12px) rotate(-24deg)', line('M100 44V22', 6) + dot(100, 17, 11, '#FFE14D'))}
      ${box(34, 42, 132, 130, 24, body)}
      ${flying(
        'translate(-10px,-8px) rotate(-18deg)',
        shape('M22 62Q4 62 8 80Q12 92 24 90V130Q12 128 8 140Q4 158 22 158Q40 158 38 140V80Q40 62 22 62Z', '#E8425A'),
      )}
      ${line('M22 158q-10 10 4 14t4 12 14 6')}
      ${eyes(76, 130, 88, 23, darker(body))}
      ${cheeks(54, 152, 122)}
      ${box(66, 128, 74, 28, 9, '#fff')}
      ${calm(line('M74 138q29 20 58 0M88 129v27M103 129v27M118 129v27', 4))}
      ${worried(line('M72 144l9-8 9 13 9-13 9 13 9-13 9 11 7-6', 5, '#E8425A'))}
      ${bigMouths(103, 142)}`),
};
