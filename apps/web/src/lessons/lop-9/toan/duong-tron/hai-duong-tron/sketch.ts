import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, ease, formulaLine, lerp } from '@/lib/draw/geometry';
import { drawPaper, spanArrow } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';
import { circ, dot, seg } from '@/lib/draw/math9';

export interface TwoCirclesScene {
  R: number;
  r: number;
  d: number;
  /** tìm d để tiếp xúc: dừng ở R + r rồi tới R − r */
  touch: boolean;
  verdict: string;
  /** 0..1 dời tới vị trí (hoặc tiếp xúc ngoài), 1..2 so sánh (hoặc tiếp xúc trong) */
  t: number;
  done: boolean;
}

export function drawTwoCircles(p: p5, s: TwoCirclesScene) {
  drawPaper(p);
  const { R, r } = s;
  const start = Math.max(s.touch ? R + r : s.d, R + r) + 1;
  const goal = s.touch ? R + r : s.d;
  const k1 = ease(clamp01(s.t * (s.touch ? 1.6 : 1)));
  let d = lerp(start, goal, k1);
  const inner = s.touch && s.t > 1;
  if (inner) d = lerp(R + r, R - r, ease(clamp01((s.t - 1) * 1.4)));
  const u = Math.min(330 / (2 * R), 660 / (start + R + r));
  const cx = 400 - ((start + r - R) * u) / 2;
  const cy = 236;
  circ(p, cx, cy, R * u, COL.a, 3.5);
  circ(p, cx + d * u, cy, r * u, COL.b, 3.5);
  const O = [cx, cy] as const;
  const P = [cx + d * u, cy] as const;
  seg(p, O, P, COL.ink, 3);
  // giao điểm
  const x = d === 0 ? null : (d * d + R * R - r * r) / (2 * d);
  const h2 = x === null ? -1 : R * R - x * x;
  const touching = Math.abs(d - (R + r)) < 0.01 || Math.abs(d - (R - r)) < 0.01;
  if (x !== null && touching) dot(p, [cx + x * u, cy], 'A', 0, -20, COL.restText);
  else if (x !== null && h2 > 0) {
    dot(p, [cx + x * u, cy - Math.sqrt(h2) * u], 'A', 0, -18, COL.restText);
    dot(p, [cx + x * u, cy + Math.sqrt(h2) * u], 'B', 0, 20, COL.restText);
  }
  dot(p, O, 'O', -16, 14, COL.aText);
  if (d * u > 4) dot(p, P, "O'", 16, 14, COL.bText);
  txt(p, `R = ${R} cm`, cx, cy - (R * u) * 0.55, { size: 16, col: COL.aText });
  const settled = s.touch ? (s.t > 0.65 && s.t <= 1) || s.t > 1.75 : s.t >= 1;
  if (settled && d * u > 60) spanArrow(p, O[0], P[0], 432, `OO' = ${s.touch ? (s.done || !inner ? (inner ? R - r : R + r) : '?') : s.d} cm`);
  caption(p, s.touch ? (inner ? 'Tiếp xúc trong: đường tròn nhỏ nằm trong, chạm tại A' : 'Tiếp xúc ngoài: hai đường tròn chạm nhau tại A') : s.t < 1 ? 'Đưa hai đường tròn tới vị trí đã cho' : "So sánh OO' với R + r và R − r", 28);
  if (s.done) formulaLine(p, s.verdict, 470);
}
