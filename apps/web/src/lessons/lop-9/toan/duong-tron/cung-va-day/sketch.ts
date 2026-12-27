import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, ease, formulaLine, mid } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';
import { angleAt, arcOf, circ, dot, pol, seg, segLabel } from '@/lib/draw/math9';

export interface ArcScene {
  n: number;
  /** 0..1 cung nhỏ, 1..2 cung lớn */
  t: number;
  done: boolean;
}

export function drawArcs(p: p5, s: ArcScene) {
  drawPaper(p);
  const [cx, cy, r] = [400, 244, 160];
  const [a1, a2] = [90 - s.n / 2, 90 + s.n / 2];
  const O = [cx, cy] as const;
  const [A, B] = [pol(cx, cy, r, a2), pol(cx, cy, r, a1)];
  circ(p, cx, cy, r, COL.inkLine, 3, '#FFFFFF');
  seg(p, O, A, COL.ink, 3);
  seg(p, O, B, COL.ink, 3);
  arcOf(p, cx, cy, r, a2, a2 + (360 - s.n) * clamp01(s.t - 1), COL.b, 7);
  arcOf(p, cx, cy, r, a1, a1 + s.n * clamp01(s.t), COL.a, 7);
  if (s.n < 180) angleAt(p, O, A, B, `${s.n}°`, COL.ink, 34, 18);
  else {
    arcOf(p, cx, cy, 30, a1, a2, COL.ink, 2.5);
    txt(p, '180°', cx, cy - 48, { size: 18, col: COL.ink });
  }
  dot(p, O, 'O', 0, 22, COL.text);
  dot(p, A, 'A', A[0] < cx - 20 ? -18 : -14, -12);
  dot(p, B, 'B', 16, -12);
  if (s.t >= 1) txt(p, s.done ? `Cung nhỏ AB: ${s.n}°` : 'Cung nhỏ AB', cx, 64, { size: 18, col: COL.aText });
  if (s.done) txt(p, `Cung lớn AB: ${360 - s.n}°`, cx, 426, { size: 18, col: COL.bText });
  caption(p, s.t < 1 ? 'Cung nằm bên trong góc ở tâm là cung nhỏ' : 'Phần còn lại của đường tròn là cung lớn', 28);
  if (s.done) formulaLine(p, `${s.n}° + ${360 - s.n}° = 360°`, 466);
}

export interface ChordScene {
  R: number;
  d: number;
  half: string;
  chord: string;
  /** 0..1 kẻ OH, 1..2 tính nửa dây */
  t: number;
  done: boolean;
}

export function drawChord(p: p5, s: ChordScene) {
  drawPaper(p);
  const r = 168;
  const u = r / s.R;
  const [cx, cy] = [400, 246];
  const h = Math.sqrt(s.R * s.R - s.d * s.d) * u;
  const y = cy + s.d * u;
  const O = [cx, cy] as const;
  const [A, B, H] = [[cx - h, y] as const, [cx + h, y] as const, [cx, y] as const];
  circ(p, cx, cy, r, COL.b, 3.5, '#FFFFFF');
  seg(p, A, B, COL.ink, 4);
  const k = ease(clamp01(s.t));
  seg(p, O, H, COL.a, 4, k);
  if (s.t >= 1) {
    seg(p, O, A, COL.b, 3, clamp01(s.t - 1));
    if (s.d > 0) angleAt(p, H, A, O, '', COL.text, 24);
  }
  segLabel(p, O, H, `${s.d} cm`, COL.aText, 40, 0);
  if (s.done) {
    segLabel(p, O, A, `${s.R} cm`, COL.bText, -24, -16);
    segLabel(p, mid(A, H), mid(A, H), s.half, COL.ink, 0, 22, 15);
  }
  dot(p, O, 'O', 0, -20, COL.text);
  if (s.d > 0) dot(p, H, 'H', 14, 18);
  dot(p, A, 'A', -18, 8);
  dot(p, B, 'B', 18, 8);
  caption(p, s.t < 1 ? 'Kẻ OH vuông góc với dây AB' : 'H là trung điểm của AB; tam giác OAH vuông tại H', 28);
  if (s.done) formulaLine(p, s.chord, 460);
}
