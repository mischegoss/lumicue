// The robot voice: listens carefully, hears something else.
import { bigMouths, bobbing, box, calm, cheeks, darker, dot, eyes, flying, line, worried } from '../parts.js';

export default {
  bodyColors: ['#B9C6D9', '#7FD4E8', '#F5B95F', '#C8A7F2'],
  draw: (body) =>
    bobbing(`
      ${box(56, 156, 88, 28, 10, darker(body))}
      ${box(84, 144, 32, 16, 0, '#C9C3E6')}
      ${flying('translate(6px,-14px) rotate(28deg)', line('M100 48V26', 6) + dot(100, 19, 11, '#FF5E7A'))}
      ${box(22, 80, 20, 36, 6, darker(body))}${box(158, 80, 20, 36, 6, darker(body))}
      ${box(36, 46, 128, 102, 20, body)}
      ${eyes(74, 126, 86, 21, darker(body))}
      ${box(68, 116, 64, 20, 6, '#fff')}
      ${calm(line('M84 117v18M100 117v18M116 117v18', 4))}
      ${worried(line('M74 128l8-7 8 11 8-11 8 11 8-11 8 7', 4, '#E8425A'))}
      ${bigMouths(100, 126)}
      ${cheeks(52, 148, 118)}`),
};
