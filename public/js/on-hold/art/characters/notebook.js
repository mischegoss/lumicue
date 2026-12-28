// The notebook: every password you have ever had, three of them crossed out.
import { bobbing, box, cheeks, eyes, line, mouth, words } from '../parts.js';

export default {
  bodyColors: ['#9BE38A', '#FFC94D', '#FF9A7A', '#7FC8F8'],
  draw: (body) =>
    bobbing(`
      ${box(40, 14, 128, 166, 10, '#fff')}
      ${box(32, 10, 128, 166, 10, body)}
      ${line('M52 12V174', 5)}
      ${box(66, 24, 82, 34, 5, '#fff')}
      ${words('PASSWORDS', 107, 46, 12.5)}
      ${eyes(86, 130, 92, 19, body)}
      ${mouth(108, 132, 15, 12)}
      ${cheeks(70, 146, 118)}`),
};
