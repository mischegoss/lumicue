/* Paints one frame of the game. Nothing in here changes the game itself. */
import { ROAD_HEIGHT, ROW_HEIGHT, SAFE_ROW, START_ROW } from './settings.js';
import { FROG_COLORS, FROG_JUMPING, FROG_SITTING } from './sprites.js';
import { truckX } from './traffic.js';

const ASPHALT = '#333';
const YELLOW = '#FFD02E';

/**
 *   frog  { x, y, isJumping }
 *   bonk  { x, y, timeLeft }, or null when nobody has been hit
 */
export function drawGame(canvas, { trucks, frog, bonk }) {
  const pen = canvas.getContext('2d');
  const { width } = canvas;
  drawRoad(pen, width);
  trucks.forEach((truck) => drawTruck(pen, width, truck));

  const isBlinkedOff = bonk && Math.floor(bonk.timeLeft * 12) % 2 === 1;
  if (!isBlinkedOff) drawFrog(pen, frog);
  if (bonk) drawBonk(pen, width, bonk);
}

function fill(pen, color, x, y, width, height) {
  pen.fillStyle = color;
  pen.fillRect(x, y, width, height);
}

function write(pen, text, x, y, size, color) {
  pen.font = `${size}px Pixel, monospace`;
  pen.textBaseline = 'top';
  pen.fillStyle = color;
  pen.fillText(text, x, y);
}

function drawRoad(pen, width) {
  fill(pen, ASPHALT, 0, 0, width, ROAD_HEIGHT);

  for (const row of [SAFE_ROW, START_ROW]) {
    const y = row * ROW_HEIGHT;
    fill(pen, '#1B7A3E', 0, y, width, ROW_HEIGHT);
    for (let i = 0; i < width / 14; i++) {
      const nudge = row === START_ROW ? 6 : 0;
      fill(pen, '#2A9552', i * 14 + nudge, y + 4 + ((i * 7) % 15), 4, 2); // blades of grass
    }
  }

  // Dashed white lines between lanes, and a double yellow line down the middle
  for (const row of [2, 4]) {
    for (let i = 0; i < width / 28; i++) fill(pen, '#fff', i * 28 + 6, row * ROW_HEIGHT - 1, 14, 2);
  }
  fill(pen, YELLOW, 0, 3 * ROW_HEIGHT - 2, width, 1);
  fill(pen, YELLOW, 0, 3 * ROW_HEIGHT + 1, width, 1);
}

function drawTruck(pen, roadWidth, truck) {
  const x = Math.round(truckX(truck));
  const y = truck.row * ROW_HEIGHT + 3;
  const { length, label } = truck;
  if (x > roadWidth || x + length < 0) return;

  const facesRight = truck.speed > 0;
  fill(pen, '#000', x - 1, y - 1, length + 2, 20); // outline
  fill(pen, '#fff', facesRight ? x : x + 15, y, length - 15, 18); // trailer
  fill(pen, YELLOW, facesRight ? x + length - 14 : x, y + 1, 14, 16); // cab
  fill(pen, '#111', facesRight ? x + length - 7 : x + 3, y + 4, 4, 10); // window
  write(pen, label, facesRight ? x + 4 : x + 18, y + 5, 8, '#111');
}

function drawFrog(pen, frog) {
  const picture = frog.isJumping ? FROG_JUMPING : FROG_SITTING;
  const left = Math.round(frog.x);
  const top = Math.round(frog.y) - (frog.isJumping ? 3 : 0);

  // Once slightly bigger in black for the outline, then again in color
  for (const outline of [1, 0]) {
    picture.forEach((row, rowNumber) => {
      [...row].forEach((letter, column) => {
        if (letter === '.') return;
        const size = 2 + outline * 2;
        const color = outline ? '#111' : FROG_COLORS[letter];
        fill(pen, color, left + column * 2 - outline, top + rowNumber * 2 - outline, size, size);
      });
    });
  }
}

function drawBonk(pen, roadWidth, { x, y }) {
  const width = 80;
  const left = Math.max(4, Math.min(roadWidth - width - 4, x + 12 - width / 2));
  fill(pen, '#000', left - 6, y - 1, width + 12, 26);
  fill(pen, YELLOW, left - 4, y + 1, width + 8, 22);
  write(pen, 'BONK!', left, y + 4, 16, '#000');
}
