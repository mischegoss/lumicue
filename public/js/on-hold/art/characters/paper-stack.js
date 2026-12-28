// The stack of paperwork: grows when you are not looking.
import { bobbing, box, cheeks, eyes, flying, line, mouth, PAPER_LINES } from '../parts.js';

const sheet = (x, y, turn, color) => `<g transform="rotate(${turn} 100 100)">${box(x, y, 124, 132, 4, color)}</g>`;

export default {
  bodyColors: ['#FFE14D', '#FFB0C8', '#9ADCF5', '#B9EBA0'],
  draw: (body) =>
    bobbing(`
      ${flying('translate(-20px,-20px) rotate(-22deg)', sheet(40, 40, -11, '#fff'))}
      ${flying('translate(20px,-16px) rotate(24deg)', sheet(36, 42, 9, body))}
      ${sheet(38, 44, -4, '#E4E0F7')}
      ${box(38, 44, 124, 134, 4, '#fff')}
      ${box(38, 44, 124, 22, 4, body)}
      ${line('M52 158h64M52 168h44', 4, PAPER_LINES)}
      ${eyes(76, 124, 96, 20, '#EDEAFB')}
      ${mouth(100, 136, 16, 11)}
      ${cheeks(54, 146, 122)}`),
};
