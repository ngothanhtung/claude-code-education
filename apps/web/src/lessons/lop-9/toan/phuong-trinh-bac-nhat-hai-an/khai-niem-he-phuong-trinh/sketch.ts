import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, formulaLine } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { dot, graph, guides, legend, plane } from '@/lib/draw/math9';
import { lin, uni } from '@/lib/alg';

export interface Line {
  a: number;
  b: number;
  c: number;
}
export interface PairScene {
  lines: Line[];
  x0: number;
  y0: number;
  /** từng phương trình có thỏa mãn không */
  ok: boolean[];
  /** 0..1 vẽ các đường thẳng nghiệm, 1..2 đặt điểm (x₀; y₀) */
  t: number;
  done: boolean;
}

export function drawPair(p: p5, s: PairScene) {
  drawPaper(p);
  const v = plane(p);
  const cols = [COL.a, COL.b];
  s.lines.forEach((l, i) => {
    graph(p, v, (x) => (l.c - l.a * x) / l.b, cols[i], s.t);
  });
  legend(p, s.lines.map((l) => uni(`${lin(l.a, 0)} ${l.b < 0 ? '-' : '+'} ${Math.abs(l.b) === 1 ? '' : Math.abs(l.b)}y = ${l.c}`)), [COL.aText, COL.bText]);
  if (clamp01(s.t - 1) > 0) {
    guides(p, v, s.x0, s.y0);
    const right = s.x0 < 7;
    dot(p, [v.X(s.x0), v.Y(s.y0)], uni(`(${s.x0}; ${s.y0})`), right ? 38 : -38, -16);
  }
  const all = s.ok.every(Boolean);
  const many = s.lines.length > 1;
  caption(p, s.t < 1 ? `Mỗi điểm trên đường thẳng là một nghiệm của phương trình` : s.done ? (all ? (many ? 'Điểm nằm trên cả hai đường thẳng' : 'Điểm nằm trên đường thẳng') : many ? 'Điểm không nằm trên cả hai đường thẳng' : 'Điểm không nằm trên đường thẳng') : 'Đặt cặp số đã cho lên mặt phẳng tọa độ');
  if (s.done) formulaLine(p, uni(`(${s.x0}; ${s.y0})`) + (all ? ' là nghiệm' : ' không là nghiệm'), 462);
}
