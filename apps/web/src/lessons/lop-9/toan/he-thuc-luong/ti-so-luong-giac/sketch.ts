import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { TINT, caption, clamp01, poly, type Pt } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';
import { angleAt, seg, segLabel } from '@/lib/draw/math9';

export interface TriangleScene {
  b: number;
  c: number;
  /** chữ trên cạnh huyền và ở góc B */
  aText: string;
  angle: string;
  /** các dòng hiện dần bên phải */
  lines: readonly { s: string; col: string }[];
  t: number;
  done: boolean;
}

export function drawTrig(p: p5, s: TriangleScene) {
  drawPaper(p);
  const u = Math.min(330 / s.c, 290 / s.b);
  const [w, h] = [s.c * u, s.b * u];
  const x0 = 250 - w / 2;
  const y0 = 262 + h / 2;
  // B ở bên trái, góc vuông A ở bên phải
  const B: Pt = [x0, y0];
  const A: Pt = [x0 + w, y0];
  const C: Pt = [x0 + w, y0 - h];
  poly(p, [A, B, C], TINT.ink, null);
  const n = s.lines.length;
  const step = Math.floor(clamp01(s.t) * n + 1e-6);
  seg(p, A, C, COL.a, 5);
  seg(p, A, B, COL.b, 5);
  seg(p, B, C, COL.ink, 5);
  angleAt(p, A, B, C, '', COL.text, 30);
  angleAt(p, B, A, C, s.angle, COL.restText, 40, 18);
  txt(p, 'B', B[0] - 18, B[1] + 6, { size: 20 });
  txt(p, 'A', A[0] + 16, A[1] + 12, { size: 20 });
  txt(p, 'C', C[0] + 16, C[1] - 8, { size: 20 });
  segLabel(p, A, C, `${s.b} cm`, COL.aText, 40, 0);
  segLabel(p, A, B, `${s.c} cm`, COL.bText, 0, 22);
  segLabel(p, B, C, s.aText, COL.ink, -h / Math.hypot(w, h) * 46, (-w / Math.hypot(w, h)) * 24);
  txt(p, 'Đối với góc B:', 500, 100, { size: 17, col: COL.muted, align: 'left' });
  txt(p, 'AC là cạnh đối', 500, 128, { size: 17, col: COL.aText, align: 'left' });
  txt(p, 'AB là cạnh kề', 500, 154, { size: 17, col: COL.bText, align: 'left' });
  s.lines.forEach((l, i) => { if (i < step || s.done) txt(p, l.s, 500, 208 + i * 44, { size: 21, col: l.col, align: 'left' }); });
  caption(p, s.done ? 'Tỉ số chỉ phụ thuộc số đo góc B, không phụ thuộc tam giác to hay nhỏ' : 'Tam giác ABC vuông tại A, xét góc nhọn B');
}
