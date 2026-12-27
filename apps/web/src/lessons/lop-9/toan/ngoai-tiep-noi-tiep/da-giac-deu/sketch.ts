import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { TINT, caption, clamp01, ease, formulaLine, poly } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';
import { angleAt, arcOf, circ, dot, pol, seg } from '@/lib/draw/math9';

const [CX, CY, R] = [400, 238, 170] as const;
const NAMES = 'ABCDEFGHIKLM';

export interface PolygonScene {
  n: number;
  rotate: boolean;
  /** goc: 0..1 chia thành tam giác, 1..2 đọc góc; quay: 0..n, mỗi đơn vị là một lần quay 360°/n */
  t: number;
  angle: string;
  result: string;
  done: boolean;
}

export function drawPolygon(p: p5, s: PolygonScene) {
  drawPaper(p);
  const at = (i: number, turn = 0) => pol(CX, CY, R, 90 + (360 / s.n) * i - turn);
  const pts = Array.from({ length: s.n }, (_, i) => at(i));
  const O = [CX, CY] as const;
  circ(p, CX, CY, R, COL.inkLine, 2.5, '#FFFFFF');
  if (s.rotate) {
    const step = Math.min(s.n, Math.floor(s.t + 1e-6));
    // quay nhanh rồi dừng một nhịp khi hình trùng với chính nó
    const part = s.t >= s.n ? 0 : ease(clamp01((s.t - step) * 1.5));
    const turn = ((step + part) * 360) / s.n;
    const moved = pts.map((_, i) => at(i, turn));
    const match = part === 0 || part === 1;
    poly(p, pts, null, COL.inkLine, 6);
    poly(p, moved, match ? TINT.b : TINT.ink, match ? COL.b : COL.ink, 3.5);
    seg(p, O, at(0), COL.inkLine, 2);
    seg(p, O, moved[0], COL.a, 3.5);
    if (turn > 0.5 && turn < 359.5) arcOf(p, CX, CY, 44, 90 - turn, 90, COL.a, 3);
    pts.forEach((v, i) => txt(p, NAMES[i], CX + (v[0] - CX) * 1.13, CY + (v[1] - CY) * 1.13, { size: 18, col: COL.muted }));
    dot(p, moved[0], '', 0, 0, COL.a);
    dot(p, O, 'O', -16, 14, COL.text);
    const deg = Math.round(turn);
    caption(p, match && turn > 0 ? `Quay ${deg}°: đa giác trùng với chính nó` : `Quay thuận chiều kim đồng hồ quanh O: ${deg}°`, 26);
  } else {
    poly(p, pts, TINT.ink, COL.ink, 3.5);
    const cuts = s.n - 3;
    const k = clamp01(s.t) * cuts;
    for (let i = 0; i < cuts; i++) seg(p, pts[0], pts[i + 2], COL.b, 2.5, clamp01(k - i));
    if (s.t >= 1) {
      for (let i = 1; i < s.n - 1; i++) {
        const g = [pts[0], pts[i], pts[i + 1]];
        txt(p, String(i), (g[0][0] + g[1][0] + g[2][0]) / 3, (g[0][1] + g[1][1] + g[2][1]) / 3, { size: s.n > 9 ? 13 : 17, col: COL.bText });
      }
      const last = Math.floor(s.n / 2);
      angleAt(p, pts[last], pts[last - 1], pts[last + 1] ?? pts[0], s.done ? s.angle : '?', COL.aText, 26, 16);
    }
    pts.forEach((v, i) => dot(p, v, NAMES[i], ((v[0] - CX) / R) * 21, ((v[1] - CY) / R) * 21, COL.text));
    caption(p, s.t < 1 ? 'Kẻ các đường chéo từ đỉnh A' : `Đa giác được chia thành ${s.n - 2} tam giác`, 24);
  }
  if (s.done) formulaLine(p, s.result, 466);
}
