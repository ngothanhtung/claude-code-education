import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, ease, formulaLine } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';
import { angleAt, arcOf, circ, dot, pol, seg } from '@/lib/draw/math9';

export interface InscribedScene {
  /** số đo cung nhỏ AB (≤ 180) */
  n: number;
  center: string;
  inscribed: string;
  result: string;
  /** 0..1 M chạy từ gần A sang gần B, 1..2 M trở lại vị trí giữa */
  t: number;
  done: boolean;
}

export function drawInscribed(p: p5, s: InscribedScene) {
  drawPaper(p);
  const [cx, cy, r] = [400, 240, 172];
  const O = [cx, cy] as const;
  const [a, b] = [270 - s.n / 2, 270 + s.n / 2];
  const [A, B] = [pol(cx, cy, r, a), pol(cx, cy, r, b)];
  // M nằm trên cung lớn, đi từ gần B (b + 14°) tới gần A
  const [lo, hi] = [b + 14, a + 346];
  const at = s.t <= 1 ? ease(clamp01(s.t)) * 0.95 + 0.05 : 1 - 0.62 * ease(clamp01(s.t - 1));
  const M = pol(cx, cy, r, lo + (hi - lo) * (s.t === 0 ? 0.38 : at));
  circ(p, cx, cy, r, COL.inkLine, 3, '#FFFFFF');
  arcOf(p, cx, cy, r, a, b, COL.a, 7);
  seg(p, O, A, COL.b, 3);
  seg(p, O, B, COL.b, 3);
  seg(p, M, A, COL.ink, 3.5);
  seg(p, M, B, COL.ink, 3.5);
  if (s.n < 180) angleAt(p, O, A, B, s.center, COL.bText, 26, 17);
  else {
    arcOf(p, cx, cy, 24, 180, 360, COL.bText, 2.5);
    txt(p, s.center, cx, cy + 44, { size: 17, col: COL.bText });
  }
  angleAt(p, M, A, B, s.inscribed, COL.ink, 34, 17);
  dot(p, O, 'O', 0, -18, COL.text);
  dot(p, A, 'A', A[0] - cx < -20 ? -16 : 0, 16, COL.aText);
  dot(p, B, 'B', B[0] - cx > 20 ? 16 : 0, 16, COL.aText);
  const out = Math.hypot(M[0] - cx, M[1] - cy) || 1;
  dot(p, M, 'M', ((M[0] - cx) / out) * 22, ((M[1] - cy) / out) * 22);
  caption(p, s.done ? 'Góc nội tiếp bằng nửa góc ở tâm cùng chắn cung nhỏ AB' : 'Cho M chạy trên cung lớn: góc AMB không đổi', 26);
  if (s.done) formulaLine(p, s.result, 466);
}
