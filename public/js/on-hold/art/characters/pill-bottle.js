// The pill bottle: pops its cap and loses its pills.
import { bobbing, box, calm, cheeks, eyes, flying, INK, line, mouth, PAPER_LINES, worried } from '../parts.js';

const pill = (x, y, turn, color) => `
  <g transform="rotate(${turn} ${x} ${y})" stroke="${INK}" stroke-width="4">
    <rect x="${x - 14}" y="${y - 7}" width="28" height="14" rx="7" fill="#fff"/>
    <path d="M${x} ${y - 7}h7a7 7 0 0 1 0 14h-7z" fill="${color}"/>
  </g>`;

export default {
  bodyColors: ['#FF9A3D', '#5FD6C4', '#FF7FA8', '#8FA8FF'],
  draw: (body) =>
    bobbing(`
      ${worried(pill(44, 30, -40, '#E8425A') + pill(158, 34, 30, '#5FD6C4') + pill(28, 72, 70, '#FFE14D') + pill(176, 76, -60, '#E8425A'))}
      ${box(48, 50, 104, 128, 16, body)}
      ${box(48, 72, 104, 82, 0, '#fff')}
      ${flying(
        'translate(10px,-24px) rotate(20deg)',
        box(40, 20, 120, 34, 8, '#fff') +
          line('M58 28v18M75 28v18M92 28v18M109 28v18M126 28v18M143 28v18', 4, PAPER_LINES),
      )}
      ${eyes(78, 122, 98, 19, '#FFD9B0')}
      ${calm(line('M60 74q16-8 32 2M108 72q18-12 34 0', 6))}
      ${mouth(100, 135, 16, 11)}
      ${cheeks(60, 140, 122)}`),
};
