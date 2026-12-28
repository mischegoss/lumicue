/*
 * Drawing parts shared by every character: eyes, mouths, outlines and so on.
 *
 * Each character is drawn inside a box 200 wide and 190 tall.
 * Four wrappers control how a drawing behaves (the CSS is in css/on-hold/card.css):
 *   bobbing(...)       sways gently while the card waits
 *   calm(...)          shows only while the character is feeling smug
 *   worried(...)       shows only once the card heads for the shredder
 *   flying(move, ...)  jumps to a new spot when the character gets worried
 */

export const INK = '#1D1147';
export const PAPER_LINES = '#C9C3E6';

export const bobbing = (art) => `<g class="bobbing">${art}</g>`;
export const calm = (art) => `<g class="calm">${art}</g>`;
export const worried = (art) => `<g class="worried">${art}</g>`;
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

/** Two eyes, with smug eyelids that vanish when the character gets worried. */
export const eyes = (leftX, rightX, y, r, eyelidColor) =>
  eye(leftX, y, r) + eye(rightX, y, r) + calm(eyelid(leftX, y, r, eyelidColor) + eyelid(rightX, y, r, eyelidColor));

export const cheeks = (leftX, rightX, y) =>
  `<circle cx="${leftX}" cy="${y}" r="7" fill="#FF5E8E"/><circle cx="${rightX}" cy="${y}" r="7" fill="#FF5E8E"/>`;

/** A lopsided smile that turns into a big round "uh-oh". */
export const mouth = (x, y, width = 16, height = 12) =>
  calm(line(`M${x - 21} ${y - 4}q24 14 43 -5`, 6)) +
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
