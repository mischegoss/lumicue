// The flip phone: your code went here. It has been in a drawer since 2009.
import { bobbing, box, cheeks, darker, eyes, flying, line, mouth } from '../parts.js';

export default {
  bodyColors: ['#C9C3E6', '#FF8FB1', '#7FC8F8', '#9BE38A'],
  draw: (body) =>
    bobbing(`
      ${line('M140 40V8', 9)}${line('M140 40V12', 3, '#C9C3E6')}
      ${flying('translateY(-14px) rotate(-7deg)', `
        ${box(46, 26, 108, 82, 16, body)}
        ${box(57, 37, 86, 60, 7, '#DDF3E4')}
        ${eyes(80, 120, 60, 15, '#B5DDC2')}
        ${mouth(100, 84, 10, 7)}
        ${cheeks(65, 135, 80)}`)}
      ${box(46, 112, 108, 70, 16, darker(body, 0.12))}
      ${[0, 1, 2, 3, 4, 5].map((n) => box(60 + (n % 3) * 29, 124 + Math.floor(n / 3) * 25, 22, 17, 6, '#fff')).join('')}`),
};
