// The desk phone: when it worries, all nine buttons fly off.
import { bigMouths, bobbing, box, eyes, flying, shape, words } from '../parts.js';

const COLUMN_PUSH = [-34, 0, 34];
const ROW_PUSH = [-6, 12, 20];
const TURNS = [-40, 25, 50, -20, 60, -35, 30, -55, 15];

function buttons() {
  return TURNS.map((turn, n) => {
    const column = n % 3;
    const row = Math.floor(n / 3);
    const x = 53 + column * 33;
    const y = 110 + row * 22;
    return flying(
      `translate(${COLUMN_PUSH[column]}px,${ROW_PUSH[row]}px) rotate(${turn}deg)`,
      box(x, y, 28, 19, 5, '#fff') + words(n + 1, x + 14, y + 15, 15),
    );
  }).join('');
}

export default {
  bodyColors: ['#5FD6C4', '#FFC94D', '#A9BCEB', '#F79AC0'],
  draw: (body) =>
    bobbing(`
      ${shape('M44 62H156L170 168Q172 182 158 182H42Q28 182 30 168Z', body)}
      ${flying(
        'translateY(-20px) rotate(-12deg)',
        shape(
          'M20 50Q18 14 100 14T180 50Q182 66 166 66H146Q136 66 136 54Q100 44 64 54Q64 66 54 66H34Q18 66 20 50Z',
          '#E8425A',
        ),
      )}
      ${eyes(78, 122, 82, 19, body)}
      ${buttons()}
      ${bigMouths(100, 118)}`),
};
