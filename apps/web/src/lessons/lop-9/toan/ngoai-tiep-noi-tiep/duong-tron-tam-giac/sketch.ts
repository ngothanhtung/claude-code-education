import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { TINT, caption, clamp01, formulaLine, mid, poly, type Pt } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { angleAt, arcOf, dashed, dot, seg, segLabel } from '@/lib/draw/math9';

export interface TriangleCirclesScene {
  /** toạ độ đỉnh theo cm (trục y hướng lên), thứ tự A, B, C */
  pts: readonly [Pt, Pt, Pt];
  right: boolean;
  sides: { ab: string; bc: string; ca: string };
  R: string;
  r: string;
  /** 0..1 đường tròn ngoại tiếp, 1..2 đường tròn nội tiếp */
  t: number;
  done: boolean;
}

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function drawTriangleCircles(p: p5, s: TriangleCirclesScene) {
  drawPaper(p);
  const [A0, B0, C0] = s.pts;
  // tâm và bán kính đường tròn ngoại tiếp
  const d = 2 * (A0[0] * (B0[1] - C0[1]) + B0[0] * (C0[1] - A0[1]) + C0[0] * (A0[1] - B0[1]));
  const sq = (v: Pt) => v[0] ** 2 + v[1] ** 2;
  const O0: Pt = [
    (sq(A0) * (B0[1] - C0[1]) + sq(B0) * (C0[1] - A0[1]) + sq(C0) * (A0[1] - B0[1])) / d,
    (sq(A0) * (C0[0] - B0[0]) + sq(B0) * (A0[0] - C0[0]) + sq(C0) * (B0[0] - A0[0])) / d,
  ];
  const R0 = dist(O0, A0);
  const [a, b, c] = [dist(B0, C0), dist(C0, A0), dist(A0, B0)];
  const I0: Pt = [(a * A0[0] + b * B0[0] + c * C0[0]) / (a + b + c), (a * A0[1] + b * B0[1] + c * C0[1]) / (a + b + c)];
  const r0 = Math.abs(d) / 2 / (a + b + c);
  const u = 174 / R0;
  const to = (v: Pt): Pt => [400 + (v[0] - O0[0]) * u, 240 - (v[1] - O0[1]) * u];
  const [A, B, C, O, I] = [A0, B0, C0, O0, I0].map(to);
  const k = clamp01(s.t);
  const j = clamp01(s.t - 1);
  poly(p, [A, B, C], TINT.ink, COL.ink, 3.5);
  arcOf(p, O[0], O[1], R0 * u, 90, 90 + 360 * k, COL.a, 3.5);
  arcOf(p, I[0], I[1], r0 * u, 90, 90 + 360 * j, COL.b, 3.5);
  if (k > 0 && j < 1) [mid(A, B), mid(B, C), mid(C, A)].forEach((m) => dashed(p, m[0], m[1], O[0], O[1], COL.aLight, 1.5));
  if (j > 0) [A, B, C].forEach((v) => dashed(p, v[0], v[1], I[0], I[1], COL.b, 1.5));
  if (s.right) angleAt(p, A, B, C, '', COL.text, 28);
  if (s.done) {
    seg(p, O, B, COL.a, 3);
    const foot: Pt = s.right ? [I[0], A[1]] : [I[0], B[1]];
    seg(p, I, foot, COL.b, 3);
    segLabel(p, I, foot, s.r, COL.bText, 0, 0, 14);
  }
  const lab = (q1: Pt, q2: Pt, text: string, dx: number, dy: number) => segLabel(p, q1, q2, text, COL.ink, dx, dy, 15);
  if (s.right) {
    lab(A, B, s.sides.ab, 0, 20);
    lab(A, C, s.sides.ca, -36, 0);
    lab(B, C, s.sides.bc, 74, 4);
    dot(p, A, 'A', -16, 14);
    dot(p, B, 'B', 18, 14);
    dot(p, C, 'C', -14, -14);
  } else {
    lab(B, C, s.sides.bc, 0, 20);
    dot(p, A, 'A', 0, -20);
    dot(p, B, 'B', -18, 12);
    dot(p, C, 'C', 18, 12);
  }
  if (k > 0) dot(p, O, 'O', 14, s.right ? -16 : -10, COL.aText);
  if (j > 0 && s.right) dot(p, I, 'I', -14, -10, COL.bText);
  caption(p, s.t < 1 ? 'Ba đường trung trực gặp nhau tại tâm đường tròn ngoại tiếp' : 'Ba đường phân giác gặp nhau tại tâm đường tròn nội tiếp', 28);
  if (s.done) formulaLine(p, `R ${s.R};  r ${s.r}`, 466);
}
