import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, formulaLine } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';
import { dashed, dot, graph, inBox, legend, plane } from '@/lib/draw/math9';
import { qUni, qVal, type Q } from '@/lib/alg';

export interface EquationScene {
  product: boolean;
  f: (x: number) => number;
  g: (x: number) => number;
  names: readonly [string, string];
  roots: readonly Q[];
  /** các giá trị làm mẫu bằng 0 */
  holes: readonly number[];
  /** 0..1 biểu thức thứ nhất, 1..2 biểu thức thứ hai, 2..3 nghiệm */
  t: number;
  done: boolean;
}

export function drawEquation(p: p5, s: EquationScene) {
  drawPaper(p);
  const v = plane(p);
  s.holes.forEach((h) => {
    dashed(p, v.X(h), v.box[1], v.X(h), v.box[1] + v.box[3], COL.rest, 2.5);
    txt(p, `x ≠ ${String(h).replace('-', '−')}`, v.X(h) + 6, v.box[1] + v.box[3] - 12, { size: 14, col: COL.restText, align: 'left' });
  });
  [s.f, s.g].forEach((f, i) => {
    graph(p, v, f, i ? COL.b : COL.a, clamp01(s.t - i));
  });
  legend(p, s.names, [COL.aText, COL.bText]);
  if (s.t > 2) {
    s.roots.forEach((r) => {
      const x = qVal(r);
      const y = s.product ? 0 : s.f(x);
      if (!inBox(v, x, y)) return;
      if (!s.product) dashed(p, v.X(x), v.Y(y), v.X(x), v.Y(0), COL.ink, 2);
      dot(p, [v.X(x), v.Y(y)], s.done ? `x = ${qUni(r)}` : '?', 0, y > 0 || s.product ? -24 : 28);
    });
  }
  const inside = s.roots.every((r) => inBox(v, qVal(r), s.product ? 0 : s.f(qVal(r))));
  caption(p, s.product
    ? s.t < 2 ? 'Tìm chỗ từng nhân tử bằng 0 (đồ thị cắt trục Ox)' : 'Tích bằng 0 khi có một nhân tử bằng 0'
    : s.t < 2 ? 'Vẽ hai vế; tránh các giá trị làm mẫu bằng 0' : inside ? 'Hai vế bằng nhau tại giao điểm của hai đồ thị' : 'Giao điểm nằm ngoài khung hình');
  if (s.done) formulaLine(p, s.roots.map((r) => `x = ${qUni(r)}`).join('  hoặc  '), 462);
}
