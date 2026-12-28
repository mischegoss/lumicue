// The boombox: plays the hold music. Its eyes are the speakers.
import { bobbing, box, calm, eyes, INK, line, mouth, worried } from '../parts.js';

const note = (x, y) => `
  <g transform="translate(${x} ${y})">
    <ellipse cx="0" cy="18" rx="8" ry="6" fill="${INK}"/>${line('M7 18V-6q8 2 10 11')}
  </g>`;

const speaker = (x) => `
  <circle cx="${x}" cy="108" r="37" fill="${INK}"/><circle cx="${x}" cy="108" r="30" fill="#FFE14D"/>`;

const HANDLE = 'M56 62V40Q56 30 66 30H134Q144 30 144 40V62';

export default {
  bodyColors: ['#E8425A', '#3FB6A8', '#5B8DEF', '#F08A3C'],
  draw: (body) =>
    bobbing(`
      ${line(HANDLE, 12)}${line(HANDLE, 5, '#C9C3E6')}
      ${box(8, 60, 184, 112, 16, body)}
      ${speaker(52)}${speaker(148)}
      ${eyes(52, 148, 108, 24, '#FFC21F')}
      ${box(84, 70, 32, 13, 4, '#fff')}
      ${mouth(100, 132, 10, 13)}
      ${calm(note(24, 30))}
      ${worried(note(14, 28) + note(172, 18) + note(94, 0) + note(44, 2))}`),
};
