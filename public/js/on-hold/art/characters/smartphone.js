// The smartphone: it has one job, and one percent.
import { bobbing, box, cheeks, eyes, flying, mouth, words } from '../parts.js';

export default {
  bodyColors: ['#8E9BFF', '#FF8FB1', '#5FD6C4', '#FFC94D'],
  draw: (body) =>
    bobbing(`
      ${box(44, 10, 112, 172, 20, '#2F2560')}
      ${box(54, 22, 92, 148, 10, body)}
      ${eyes(80, 120, 88, 18, body)}
      ${mouth(100, 126, 13, 10)}
      ${cheeks(65, 135, 113)}
      ${flying('translate(12px,-12px) rotate(12deg)', box(96, 28, 64, 30, 8, '#fff') + box(160, 37, 7, 12, 2, '#fff') + box(101, 33, 9, 20, 3, '#E8425A') + words('1%', 134, 50, 19, '#D3203A'))}`),
};
