// The rubber stamp: knows one word.
import { bobbing, box, cheeks, darker, dot, eyes, flying, INK, mouth, shape, words, worried } from '../parts.js';

const inkDrops = [
  [24, 120, 9],
  [178, 112, 11],
  [14, 92, 6],
  [188, 84, 6],
]
  .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`)
  .join('');

export default {
  bodyColors: ['#5FA8E8', '#F2D04B', '#7CCB98', '#B39DF2'], // not skin tones: this is a stamp, not a person
  draw: (body) =>
    bobbing(`
      ${worried(inkDrops)}
      ${shape('M82 116H118L126 148H74Z', darker(body))}
      ${dot(100, 70, 58, body)}
      ${eyes(78, 122, 60, 19, darker(body, 0.14))}
      ${mouth(100, 100, 15, 11)}
      ${cheeks(56, 144, 84)}
      ${flying(
        'translateY(4px) rotate(-9deg)',
        box(22, 144, 156, 36, 8, '#E8425A') + words('DENIED', 100, 170, 24, '#fff'),
      )}`),
};
