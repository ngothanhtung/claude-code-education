import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { TINT, caption, clamp01, formulaLine, poly } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { angleAt, arcOf, circ, dot, pol, seg, segLabel } from '@/lib/draw/math9';

const [CX, CY, R] = [400, 240, 174] as const;

export interface CyclicScene {
  A: number;
  B: number;
  /** 0..1 tô cung chắn bởi góc A, 1..2 tô cung chắn bởi góc C */
  t: number;
  done: boolean;
}

/** Tứ giác nội tiếp có góc A, B cho trước: cung BCD = 2A, cung CDA = 2B */
export function drawCyclic(p: p5, s: CyclicScene) {
  drawPaper(p);
  const lo = Math.max(0, 2 * s.A + 2 * s.B - 360);
  const hi = Math.min(2 * s.A, 2 * s.B);
  const cd = (lo + hi) / 2;
  const [bc, da] = [2 * s.A - cd, 2 * s.B - cd];
  const ab = 360 - bc - cd - da;
  // đặt cung AB ở phía trên, đi theo ngược chiều kim đồng hồ: A, B, C, D
  const a0 = 90 - ab / 2 + 20;
  const at = [a0, a0 + ab, a0 + ab + bc, a0 + ab + bc + cd];
  const [A, B, C, D] = at.map((g) => pol(CX, CY, R, g));
  circ(p, CX, CY, R, COL.inkLine, 3, '#FFFFFF');
  poly(p, [A, B, C, D], TINT.ink, COL.ink, 3.5);
  arcOf(p, CX, CY, R, at[1], at[1] + 2 * s.A * clamp01(s.t), COL.a, 6);
  arcOf(p, CX, CY, R, at[3], at[3] + (360 - 2 * s.A) * clamp01(s.t - 1), COL.b, 6);
  angleAt(p, A, B, D, `${s.A}°`, COL.aText, 30, 16);
  angleAt(p, B, A, C, `${s.B}°`, COL.restText, 30, 16);
  angleAt(p, C, B, D, s.done ? `${180 - s.A}°` : '?', COL.bText, 30, 16);
  angleAt(p, D, C, A, s.done ? `${180 - s.B}°` : '?', COL.ink, 30, 16);
  [A, B, C, D].forEach((v, i) => dot(p, v, 'ABCD'[i], ((v[0] - CX) / R) * 22, ((v[1] - CY) / R) * 22, COL.text));
  caption(p, s.t < 1 ? 'Góc A chắn cung BCD' : s.done ? 'Hai cung ghép thành cả đường tròn: 360°' : 'Góc C chắn cung còn lại', 26);
  if (s.done) formulaLine(p, 'A + C = 180°;  B + D = 180°', 466);
}

export interface RectScene {
  a: number;
  b: number;
  diagonal: string;
  radius: string;
  t: number;
  done: boolean;
}

export function drawRectCircle(p: p5, s: RectScene) {
  drawPaper(p);
  const d = Math.hypot(s.a, s.b);
  const [w, h] = [(s.a / d) * R, (s.b / d) * R];
  const [A, B, C, D] = [[CX - w, CY - h], [CX + w, CY - h], [CX + w, CY + h], [CX - w, CY + h]] as const;
  const O = [CX, CY] as const;
  poly(p, [A, B, C, D], TINT.ink, COL.ink, 3.5);
  seg(p, A, C, COL.a, 3, clamp01(s.t));
  if (s.t > 0.5) seg(p, B, D, COL.aLight, 2, clamp01(s.t * 2 - 1));
  arcOf(p, CX, CY, R, 90, 90 + 360 * clamp01(s.t - 1), COL.b, 4);
  segLabel(p, D, C, `${s.a} cm`, COL.ink, 0, h > R * 0.85 ? -16 : 18, 16);
  segLabel(p, B, C, `${s.b} cm`, COL.ink, w > R * 0.8 ? -34 : 38, 0, 16);
  if (s.done) segLabel(p, O, A, s.radius, COL.aText, 0, 0, 15);
  if (s.t >= 1) dot(p, O, 'O', 0, 20, COL.aText);
  [A, B, C, D].forEach((v, i) => dot(p, v, 'ABCD'[i], v[0] < CX ? -16 : 16, v[1] < CY ? -14 : 14, COL.text));
  caption(p, s.t < 1 ? 'Hai đường chéo bằng nhau, cắt nhau tại trung điểm O' : 'O cách đều bốn đỉnh nên là tâm đường tròn ngoại tiếp', 26);
  if (s.done) formulaLine(p, `AC ${s.diagonal};  R ${s.radius.startsWith('≈') ? s.radius : `= ${s.radius}`}`, 466);
}
