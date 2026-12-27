import type p5 from 'p5';
import { COL } from './colors';
import { caption, clamp01, formulaLine } from './geometry';
import { dashed, dot, graph, plane } from './math9';
import { drawPaper, labelBox } from './scene';

export interface QuadraticScene {
  a: number;
  b: number;
  c: number;
  /** nghiệm bằng số và chữ trên canvas; null khi vô nghiệm */
  roots: { vals: readonly number[]; names: readonly string[] } | null;
  name: string;
  /** vẽ trục đối xứng x = −b/(2a) (dùng cho tổng hai nghiệm) */
  axisLabel?: string;
  result: string;
  /** 0..1 vẽ parabol, 1..2 đọc nghiệm */
  t: number;
  done: boolean;
}

const nice = (span: number) => [1, 2, 5, 10, 20, 50, 100].find((s) => span / s <= 8) ?? 200;

/** Parabol y = ax² + bx + c (a > 0) và các điểm chung với trục Ox: dùng cho công thức nghiệm và định lí Viète */
export function drawQuadratic(p: p5, s: QuadraticScene) {
  drawPaper(p);
  const f = (x: number) => s.a * x * x + s.b * x + s.c;
  const top = -s.b / (2 * s.a);
  const vals = s.roots?.vals ?? [];
  const half = Math.max(3, ...vals.map((x) => Math.abs(x - top) * 1.5));
  const x0 = Math.min(top - half, -1);
  const x1 = Math.max(top + half, 1);
  const ux = 680 / (x1 - x0);
  // khung nhìn theo chiều dọc: chứa đỉnh, trục Ox và nhánh parabol cao gấp rưỡi khoảng đó
  const depth = Math.min(0, f(top));
  const rise = Math.max(Math.abs(f(top)) * 1.6, s.a * 4, 4);
  const uy = 372 / ((rise - depth) * 1.18);
  const oy = 430 + depth * 1.12 * uy - 372 * 0.05;
  const v = plane(p, { ox: 60 - x0 * ux, oy, ux, uy, every: nice(x1 - x0), everyY: nice(rise - depth) });
  graph(p, v, f, COL.a, clamp01(s.t));
  if (s.axisLabel && s.t > 1) {
    dashed(p, v.X(top), v.box[1], v.X(top), v.box[1] + v.box[3], COL.rest, 2.5);
    if (s.done) labelBox(p, v.X(top), 84, s.axisLabel, COL.restText, 15);
  }
  if (s.t > 1) {
    vals.forEach((x, i) => dot(p, [v.X(x), v.Y(0)], s.done ? s.roots!.names[i] : '?', vals.length === 1 ? 0 : i === 0 ? 34 : -34, -22, i ? COL.bText : COL.ink, 16));
  }
  caption(p, s.t < 1 ? `Vẽ đồ thị ${s.name}` : s.roots ? (vals.length === 1 ? 'Parabol chạm trục Ox tại một điểm' : 'Parabol cắt trục Ox tại hai điểm: hoành độ là nghiệm') : 'Parabol không cắt trục Ox: phương trình vô nghiệm');
  if (s.done) formulaLine(p, s.result, 464);
}
