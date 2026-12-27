import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { arrow, caption, clamp01, ease, formulaLine, lerp } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { axis, dot } from '@/lib/draw/math9';
import { txt } from '@/lib/draw/primary';
import { uni } from '@/lib/alg';

export interface InequalityScene {
  add: boolean;
  a: number;
  b: number;
  c: number;
  /** 0..1 đặt a, b lên trục số, 1..2 cộng hoặc nhân với c */
  t: number;
  done: boolean;
}

export function drawInequality(p: p5, s: InequalityScene) {
  drawPaper(p);
  const span = s.add ? 12 : 20;
  const every = s.add ? 2 : 5;
  const X = axis(p, 150, -span, 2 * span, { every });
  const X2 = axis(p, 330, -span, 2 * span, { every });
  const op = s.add ? (s.c < 0 ? ` − ${-s.c}` : ` + ${s.c}`) : ` × ${s.c < 0 ? `(−${-s.c})` : s.c}`;
  const k = ease(clamp01(s.t - 1));
  const items = [
    { v: s.a, name: 'a', col: COL.a, text: COL.aText },
    { v: s.b, name: 'b', col: COL.b, text: COL.bText },
  ];
  items.forEach(({ v, name, col, text }, i) => {
    const w = s.add ? v + s.c : v * s.c;
    if (k > 0) {
      const x = lerp(X(v), X2(w), k);
      const y = lerp(150, 330, k);
      arrow(p, X(v), 184, lerp(X(v), X2(w), 1), 296, col, { k, weight: 2.5 });
      if (s.done) dot(p, [X2(w), 330], `${name}${op}`, 0, s.done && Math.abs(X2(s.add ? s.a + s.c : s.a * s.c) - X2(s.add ? s.b + s.c : s.b * s.c)) < 110 && i ? 50 : -22, text, 18);
      else dot(p, [x, y], '', 0, 0, col);
    }
    dot(p, [X(v), 150], name, 0, -22, text, 21);
  });
  txt(p, 'a < b', 60, 84, { size: 20, col: COL.ink, align: 'left' });
  const flip = !s.add && s.c < 0;
  const zero = !s.add && s.c === 0;
  caption(p, s.t < 1 ? 'Số bé hơn nằm bên trái số lớn hơn' : s.done ? (zero ? 'Nhân với 0 thì hai tích bằng nhau' : flip ? 'Nhân với số âm: thứ tự đảo lại' : s.add ? 'Cộng cùng một số: thứ tự không đổi' : 'Nhân với số dương: thứ tự không đổi') : `${s.add ? 'Cộng' : 'Nhân'} cả hai số với ${uni(String(s.c))}`);
  if (s.done) formulaLine(p, `a${op}  ${zero ? '=' : flip ? '>' : '<'}  b${op}`, 446);
}
