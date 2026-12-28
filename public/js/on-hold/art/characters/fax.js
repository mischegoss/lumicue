// The fax machine: still here, still proud of it.
import { bobbing, box, calm, darker, dot, eyes, flying, INK, line, PAPER_LINES, shape, worried } from '../parts.js';

export default {
  bodyColors: ['#E4E0F7', '#F6D9A8', '#A8DDF5', '#BFE8B4'],
  draw: (body) =>
    bobbing(`
      ${flying(
        'translateY(-16px) rotate(9deg)',
        shape('M58 72V14H142V72Z', '#fff') + line('M70 28h60M70 40h46M70 52h54', 4, PAPER_LINES),
      )}
      ${shape('M34 66H166L184 156Q186 172 170 172H30Q14 172 16 156Z', body)}
      ${dot(160, 84, 6, '#7BE3A0')}
      ${eyes(74, 126, 100, 21, darker(body))}
      <rect x="48" y="134" width="104" height="13" rx="6.5" fill="${INK}"/>
      <g class="tongue">${calm(shape('M80 141H120V156Q120 168 100 168T80 156Z', '#FF7FA8'))}</g>
      ${worried(shape('M70 141H130L138 172L122 178L128 206L104 198L88 210L82 184L62 180Z', '#FF7FA8'))}`),
};
