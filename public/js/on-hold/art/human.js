/*
 * The real human who picks up at the end. Everyone shares one drawing;
 * the colors that change who they are live in content/humans.js.
 */
import { INK } from './parts.js';

const circle = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;

export function drawHuman({ skin, neck, hair, brows, shirt, glasses }) {
  return `
  <svg viewBox="0 0 240 250">
    <!-- shirt and neck -->
    <path d="M20 250Q18 196 76 190H164Q222 196 220 250Z" fill="${shirt}" stroke="${INK}" stroke-width="6"/>
    <path d="M96 180h48v22q-24 18-48 0z" fill="${neck}" stroke="${INK}" stroke-width="6"/>

    <!-- hair behind the head, then the face, then curls on the forehead -->
    <g fill="${hair}" stroke="${INK}" stroke-width="6">
      ${circle(58, 92, 28)}${circle(182, 92, 28)}${circle(72, 54, 30)}${circle(168, 54, 30)}${circle(120, 38, 33)}
    </g>
    <path d="M62 96Q62 50 120 50T178 96V130Q176 190 120 190T62 130Z" fill="${skin}" stroke="${INK}" stroke-width="6"/>
    <g fill="${hair}">${circle(84, 58, 22)}${circle(120, 50, 24)}${circle(156, 58, 22)}</g>

    <!-- glasses, eyebrows, eyes, smile -->
    <g fill="#fff" stroke="${glasses}" stroke-width="7" stroke-linejoin="round">
      ${circle(90, 110, 21)}${circle(150, 110, 21)}<path d="M111 107q9-6 18 0"/>
    </g>
    <path d="M76 80q14-11 28-3M136 77q14-8 28 3" fill="none" stroke="${brows}" stroke-width="7" stroke-linecap="round"/>
    <g fill="${INK}">${circle(91, 109, 8)}${circle(149, 109, 8)}</g>
    <path d="M88 146Q120 156 152 146Q148 176 120 176T88 146Z" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>

    <!-- headset -->
    <path d="M52 104Q40 14 120 10T188 104" fill="none" stroke="${INK}" stroke-width="9"/>
    <g fill="#FF8A1F" stroke="${INK}" stroke-width="6">
      <rect x="42" y="96" width="22" height="38" rx="10"/><rect x="176" y="96" width="22" height="38" rx="10"/>
    </g>
    <path d="M54 134Q58 168 88 166" fill="none" stroke="${INK}" stroke-width="6"/>
    <circle cx="90" cy="165" r="8" fill="#FF8A1F" stroke="${INK}" stroke-width="5"/>
  </svg>`;
}
