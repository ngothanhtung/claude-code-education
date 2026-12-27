import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, formulaLine } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { dashed, dot, graph, guides, plane } from '@/lib/draw/math9';
import { fmt } from '@/lib/format';

export interface ParabolaScene {
  a: number;
  /** điểm đã cho khi tìm hệ số a */
  point: readonly [number, number] | null;
  name: string;
  /** 0..1 đánh dấu các điểm, 1..2 nối thành parabol */
  t: number;
  done: boolean;
}

const nice = (span: number) => [1, 2, 5, 10, 20].find((s) => span / s <= 9) ?? 50;

export function drawParabola(p: p5, s: ParabolaScene) {
  drawPaper(p);
  const up = s.a > 0;
  const xs = s.point ? [-s.point[0], 0, s.point[0]] : [-2, -1, 0, 1, 2];
  const top = Math.max(...xs.map((x) => Math.abs(s.a * x * x)), 2) * 1.35;
  const reach = Math.max(4, ...xs.map((x) => Math.abs(x) + 1.5));
  const v = plane(p, { oy: up ? 396 : 92, uy: 316 / top, ux: 330 / reach, every: 1, everyY: nice(top) });
  const f = (x: number) => s.a * x * x;
  graph(p, v, f, COL.a, clamp01(s.t - 1));
  const shown = s.point ? (s.t > 1 ? xs : [s.point[0]]) : xs.slice(0, Math.floor(clamp01(s.t) * xs.length + 1e-6));
  for (const x of shown) {
    const y = f(x);
    if (x !== 0) guides(p, v, x, y);
    dot(p, [v.X(x), v.Y(y)], x === 0 ? '' : `(${fmt(x)}; ${fmt(y)})`.replace(/-/g, '−'), x < 0 ? -44 : 44, up ? 0 : 6, COL.ink, 15);
  }
  if (s.done) dashed(p, v.X(0), v.box[1], v.X(0), v.box[1] + v.box[3], COL.rest, 3);
  caption(p, s.t < 1 ? (s.point ? 'Đánh dấu điểm đã cho' : 'Đánh dấu các điểm trong bảng giá trị') : s.done ? 'Parabol nhận trục Oy làm trục đối xứng' : 'Nối các điểm thành đường cong');
  if (s.done) formulaLine(p, `${s.name}: parabol nằm phía ${up ? 'trên' : 'dưới'} trục Ox`, 462);
}
