// The front desk: needs one more thing before we can continue.
import { bobbing, box, cheeks, darker, dot, eyes, flying, line, mouth } from '../parts.js';

const BAND = 'M36 104V92a64 64 0 0 1 128 0V104';

export default {
  bodyColors: ['#FFD25E', '#8FE0D0', '#F7A8D0', '#B7B4FF'],
  draw: (body) =>
    bobbing(`
      ${dot(100, 112, 66, body)}
      ${flying('translateY(-16px) rotate(-7deg)', line(BAND, 15) + line(BAND, 6, '#FF8A1F'))}
      ${box(20, 92, 24, 46, 10, '#FF8A1F')}${box(156, 92, 24, 46, 10, '#FF8A1F')}
      ${eyes(78, 122, 100, 20, darker(body, 0.14))}
      ${mouth(100, 146, 15, 12)}
      ${cheeks(60, 140, 128)}
      ${flying('translate(-12px,12px) rotate(-20deg)', line('M32 138q2 32 38 32', 6) + dot(76, 170, 8, '#FF8A1F'))}`),
};
