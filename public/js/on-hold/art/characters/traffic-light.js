// The traffic light: click every square it is in. No, not that one.
import { bobbing, box, cheeks, dot, eyes, flying, line, mouth } from '../parts.js';

export default {
  bodyColors: ['#FFC94D', '#FF9A7A', '#7FC8F8'],
  draw: (body) =>
    bobbing(`
      ${box(24, 8, 152, 174, 12, '#DFF1FF')}
      ${line('M75 10V180M125 10V180M26 66H174M26 124H174', 3, '#A9C6E0')}
      ${box(58, 16, 84, 160, 24, body)}
      ${flying('translateY(-8px)', dot(100, 40, 16, '#FF5E5B'))}
      ${eyes(82, 118, 84, 16, body)}
      ${mouth(100, 114, 12, 9)}
      ${cheeks(70, 130, 104)}
      ${dot(100, 150, 15, '#5EE08A')}`),
};
