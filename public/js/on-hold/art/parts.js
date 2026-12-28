/*
 * Drawing parts shared by every character: eyes, mouths, outlines and so on.
 *
 * Each character is drawn inside a box 200 wide and 190 tall.
 * Six wrappers control how a drawing behaves (the CSS is in css/on-hold/faces.css):
 *   bobbing(...)       sways gently while it waits
 *   calm(...)          shows only while the character is feeling smug
 *   worried(...)       shows only when the phone swings close
 *   teasing(...)       shows only while the character is teasing you
 *   sad(...)           shows only at the big finish, once you have your code
 *   flying(move, ...)  jumps to a new spot when the character gets worried
 */

export const INK = '#1D1147';
export const PAPER_LINES = '#C9C3E6';

export const bobbing = (art) => `<g class="bobbing">${art}</g>`;
export const calm = (art) => `<g class="calm">${art}</g>`;
export const worried = (art) => `<g class="worried">${art}</g>`;
export const teasing = (art) => `<g class="teasing">${art}</g>`;
export const sad = (art) => `<g class="sad">${art}</g>`;
export const flying = (move, art) => `<g class="flying" style="--move:${move}">${art}</g>`;

/** An open line. */
export const line = (path, width = 5, color = INK) =>
  `<path d="${path}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** A filled shape with an ink outline. */
export const shape = (path, fill) =>
  `<path d="${path}" fill="${fill}" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;

/** A box with rounded corners and an ink outline. */
export const box = (x, y, width, height, corner, fill) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${corner}" fill="${fill}" stroke="${INK}" stroke-width="4"/>`;

/** A circle with an ink outline. */
export const dot = (x, y, radius, fill) =>
  `<circle cx="${x}" cy="${y}" r="${radius}" fill="${fill}" stroke="${INK}" stroke-width="4"/>`;

export const words = (text, x, y, size, color = INK) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${color}">${text}</text>`;

/** One eye. The "pupil" group follows the player's finger. */
const eye = (x, y, r) => `
  ${dot(x, y, r, '#fff')}
  <g class="pupil">
    <circle cx="${x}" cy="${y}" r="${r * 0.46}" fill="${INK}"/>
    <circle cx="${x - r * 0.14}" cy="${y - r * 0.16}" r="${r * 0.13}" fill="#fff"/>
  </g>`;

/** A half-closed, very smug eyelid. */
const eyelid = (x, y, r, color) => shape(`M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}Z`, color);

/** Droopy eyelids, worried brows and a lot of tears. */
const sadEyes = (leftX, rightX, y, r, color) =>
  sad(
    [[leftX, -1], [rightX, 1]].map(([x, side]) =>
      // The lid slants down toward the outside
      shape(`M${x - side * r * 0.8} ${y - r * 0.6}A${r} ${r} 0 0 ${side > 0 ? 1 : 0} ${x + side * r} ${y + r * 0.1}Z`, color) +
      line(`M${x - side * r * 0.7} ${y - r * 1.75}L${x + side * r * 0.9} ${y - r * 1.2}`, 7) +
      `<g class="tear">${shape(`M${x + side * 4} ${y + r - 3}q13 18 0 24q-13 -6 0 -24Z`, '#8FE3FF')}</g>`,
    ).join(''),
  );

/** Two eyes, with smug eyelids that vanish when the character gets worried. */
export const eyes = (leftX, rightX, y, r, eyelidColor) =>
  eye(leftX, y, r) + eye(rightX, y, r) + calm(eyelid(leftX, y, r, eyelidColor) + eyelid(rightX, y, r, eyelidColor)) + sadEyes(leftX, rightX, y, r, eyelidColor);

export const cheeks = (leftX, rightX, y) =>
  `<circle cx="${leftX}" cy="${y}" r="7" fill="#FF5E8E"/><circle cx="${rightX}" cy="${y}" r="7" fill="#FF5E8E"/>`;

/** A big wobbly frown, and a big open grin. The tongue sticks out to tease you, and tucks away when they laugh. */
export const bigMouths = (x, y) =>
  sad(line(`M${x - 23} ${y + 11}q23 -30 46 0`, 12) + line(`M${x - 23} ${y + 11}q23 -30 46 0`, 5, '#FF5E7A')) +
  teasing(
    shape(`M${x - 25} ${y - 9}Q${x} ${y - 2} ${x + 25} ${y - 11}Q${x + 23} ${y + 15} ${x} ${y + 15}T${x - 25} ${y - 9}Z`, INK) +
      `<g class="tongue">${shape(`M${x - 12} ${y + 3}H${x + 14}V${y + 23}a13 13 0 0 1 -26 0Z`, '#FF5E7A')}${line(`M${x + 1} ${y + 6}v13`, 3)}</g>`,
  );

/** A smirk, up on one side. It turns into a grin to tease you, and a big round "uh-oh" when the phone comes. */
export const mouth = (x, y, width = 16, height = 12) =>
  `<g class="smirk">${calm(line(`M${x - 20} ${y}q26 12 42 -11m-7 -3q8 0 11 7`, 6))}</g>` +
  bigMouths(x, y) +
  worried(`
    <ellipse cx="${x}" cy="${y}" rx="${width}" ry="${height}" fill="${INK}"/>
    <ellipse cx="${x}" cy="${y + height * 0.5}" rx="${width * 0.6}" ry="${height * 0.38}" fill="#FF5E7A"/>`);

/** Mixes a "#RRGGBB" color with ink (to darken it) or with white (to lighten it). */
function mix(color, other, amount) {
  const channel = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const mixed = [0, 1, 2].map((i) => Math.round(channel(color, i) * (1 - amount) + channel(other, i) * amount));
  return `rgb(${mixed.join(',')})`;
}
export const darker = (color, amount = 0.22) => mix(color, INK, amount);
export const lighter = (color, amount = 0.6) => mix(color, '#FFFFFF', amount);
