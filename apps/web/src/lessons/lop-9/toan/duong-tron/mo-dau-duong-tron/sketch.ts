import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, ease, formulaLine, type Pt } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { arcOf, circ, dashed, dirOf, dot, plane, seg, segLabel } from '@/lib/draw/math9';

export interface CirclePointScene {
  symmetric: boolean;
  /** bán kính vẽ (đơn vị của hệ trục) */
  R: number;
  x: number;
  y: number;
  distance: string;
  verdict: string;
  /** diem: 0..1 vẽ đường tròn, 1..2 đo OM; doi-xung: 0..1 vẽ đường tròn, 1..2 qua tâm, 2..3 qua hai trục */
  t: number;
  done: boolean;
}

export function drawCirclePoint(p: p5, s: CirclePointScene) {
  drawPaper(p);
  const v = plane(p, { every: 1, ux: 28 });
  const O: Pt = [v.X(0), v.Y(0)];
  const M: Pt = [v.X(s.x), v.Y(s.y)];
  const r = s.R * 28;
  const k = clamp01(s.t);
  const from = s.symmetric ? dirOf(O, M) : 0;
  arcOf(p, O[0], O[1], r, from, from + 360 * k, COL.b, 3.5);
  const out = s.y >= 0 ? -20 : 22;
  if (s.symmetric) {
    const c = ease(clamp01(s.t - 1));
    const x = ease(clamp01(s.t - 2));
    const at = (a: number, b: number): Pt => [v.X(a), v.Y(b)];
    const name = (n: string, a: number, b: number) => (s.done ? `${n}(${a}; ${b})`.replace(/-/g, '−') : n);
    if (c > 0) {
      seg(p, M, at(-s.x * c, -s.y * c), COL.ink, 2.5);
      dot(p, at(s.x - 2 * s.x * c, s.y - 2 * s.y * c), c >= 1 ? name('A', -s.x, -s.y) : '', 0, -out + 2, COL.ink, 16);
    }
    if (x > 0) {
      const [B, C] = [at(s.x, s.y - 2 * s.y * x), at(s.x - 2 * s.x * x, s.y)];
      dashed(p, M[0], M[1], B[0], B[1], COL.a, 2);
      dashed(p, M[0], M[1], C[0], C[1], COL.rest, 2);
      dot(p, B, x >= 1 ? name('B', s.x, -s.y) : '', 0, -out + 2, COL.aText, 16);
      dot(p, C, x >= 1 ? name('C', -s.x, s.y) : '', 0, out, COL.restText, 16);
    }
    dot(p, O, '', 0, 0, COL.text);
    dot(p, M, s.done ? name('M', s.x, s.y) : 'M', 0, out, COL.bText, 16);
    caption(p, s.t < 1 ? 'Đường tròn tâm O đi qua điểm M' : s.t < 2 ? 'Lấy đối xứng qua tâm O' : 'Lấy đối xứng qua hai trục Ox, Oy (hai đường thẳng đi qua tâm)');
    if (s.done) formulaLine(p, 'A, B, C đều nằm trên đường tròn', 462);
    return;
  }
  if (s.t > 1) {
    seg(p, O, M, COL.a, 3.5, clamp01(s.t - 1));
    if (s.done) segLabel(p, O, M, s.distance, COL.aText, s.x * s.y > 0 ? -34 : 34, -10, 15);
  }
  dot(p, O, '', 0, 0, COL.text);
  dot(p, M, 'M', s.x >= 0 ? 16 : -16, s.y >= 0 ? -14 : 16, COL.aText);
  caption(p, s.t < 1 ? 'Vẽ đường tròn (O; R)' : 'So sánh khoảng cách OM với bán kính R');
  if (s.done) formulaLine(p, s.verdict, 462);
}
