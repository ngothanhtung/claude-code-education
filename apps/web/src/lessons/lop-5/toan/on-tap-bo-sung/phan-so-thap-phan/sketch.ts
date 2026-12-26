import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, ease } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { expr, gridRect, txt } from '@/lib/draw/primary';
import { f5 } from '@/lib/num5';

export interface DecimalFractionScene {
  /** true: chia nhỏ thêm (nhân cả tử và mẫu); false: gộp ô (chia cả tử và mẫu) */
  split: boolean;
  /** phân số có mẫu bé: a/b; phân số có mẫu lớn: ak/bk */
  a: number;
  b: number;
  k: number;
  t: number;
  done: boolean;
}

export function drawDecimalFraction(p: p5, s: DecimalFractionScene) {
  drawPaper(p);
  const { a, b, k, split } = s;
  const u = ease(clamp01(s.t));
  const w = 640;
  const h = 230;
  const x = 80;
  const y = 72;
  gridRect(p, x, y, w, h, b, k, a * k, { tone: 'a', rowsK: split ? u : 1 - u });

  if (s.t === 0) caption(p, split ? `Hình chia thành ${b} phần bằng nhau, tô màu ${a} phần` : `Hình chia thành ${b * k} ô bằng nhau, tô màu ${a * k} ô`);
  else if (!s.done) caption(p, split ? `Chia mỗi phần thành ${k} ô bằng nhau` : `Gộp ${k} ô trong mỗi cột thành một phần`);
  else caption(p, split ? `Bây giờ có ${b * k} ô, đã tô ${a * k} ô` : `Bây giờ có ${b} phần, đã tô ${a} phần`);

  const op = split ? '×' : ':';
  const from = split ? [a, b] : [a * k, b * k];
  const to = split ? [a * k, b * k] : [a, b];
  const f = (n: number) => f5(n);
  expr(p, [
    [f(from[0]), f(from[1])], '=', [`${f(from[0])} ${op} ${k}`, `${f(from[1])} ${op} ${k}`], '=',
    s.done ? [f(to[0]), f(to[1])] : ['?', f(to[1])],
  ], 400, 378, { size: 30 });
  txt(p, 'Phần tô màu không thay đổi nên hai phân số bằng nhau', 400, 458, { size: 17, col: COL.muted, bold: false });
}
