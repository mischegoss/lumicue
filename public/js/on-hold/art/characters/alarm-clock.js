// The clock: has all the time in the world. Yours.
import { bigMouths, bobbing, calm, cheeks, dot, eyes, flying, line, shape, worried } from '../parts.js';

export default {
  bodyColors: ['#FF7FA8', '#5FD6C4', '#FFB04D', '#9C9BFF'],
  draw: (body) =>
    bobbing(`
      ${line('M58 160l-14 20M142 160l14 20', 9)}
      ${flying('translate(-12px,-12px) rotate(-26deg)', shape('M28 62A30 30 0 0 1 76 30Z', '#FFE14D'))}
      ${flying('translate(12px,-12px) rotate(26deg)', shape('M172 62A30 30 0 0 0 124 30Z', '#FFE14D'))}
      ${dot(100, 104, 72, body)}${dot(100, 104, 58, '#fff')}
      ${line('M100 52v7M100 150v7M48 104h5M147 104h5', 5)}
      ${eyes(78, 122, 92, 18, '#FFE3EC')}
      ${cheeks(62, 138, 118)}
      ${calm(line('M100 126L74 118M100 126L122 122', 7))}
      ${worried(line('M100 128L88 146M100 128L126 138', 7))}
      ${dot(100, 126, 4, '#E8425A')}
      ${bigMouths(100, 132)}`),
};
