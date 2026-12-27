import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, ease, formulaLine, lerp } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';
import { angleAt, circ, dot, pol, seg, segLabel } from '@/lib/draw/math9';

export interface LineScene {
  R: number;
  d: number;
  verdict: string;
  points: number;
  /** 0..1 đưa đường thẳng tới vị trí đã cho, 1..2 kẻ OH */
  t: number;
  done: boolean;
}

export function drawLineCircle(p: p5, s: LineScene) {
  drawPaper(p);
  const u = 330 / (s.R + Math.max(s.R, s.d) + 0.6);
  const r = s.R * u;
  const [cx, cy] = [400, 58 + r];
  const far = Math.min(424, cy + Math.max(s.R * 1.35, s.d) * u + 20);
  const y = lerp(far, cy + s.d * u, ease(clamp01(s.t)));
  circ(p, cx, cy, r, COL.b, 3.5, '#FFFFFF');
  seg(p, [90, y], [710, y], COL.ink, 3.5);
  txt(p, 'a', 698, y - 16, { size: 20, col: COL.ink });
  if (s.t >= 1) {
    const H = [cx, y] as const;
    seg(p, [cx, cy], H, COL.a, 3.5, clamp01(s.t - 1));
    seg(p, [cx, cy], pol(cx, cy, r, 35), COL.b, 3);
    segLabel(p, [cx, cy], pol(cx, cy, r, 35), `R = ${s.R} cm`, COL.bText, 0, -14, 15);
    if (s.d > 0) {
      angleAt(p, H, [cx, cy], [cx + 50, y], '', COL.text, 24);
      segLabel(p, [cx, cy], H, `d = ${s.d} cm`, COL.aText, -52, 0, 15);
      dot(p, H, 'H', 0, 20, COL.aText);
    }
    if (s.done && s.points === 2) {
      const h = Math.sqrt(s.R * s.R - s.d * s.d) * u;
      dot(p, [cx - h, y], 'A', -16, 18);
      dot(p, [cx + h, y], 'B', 16, 18);
    }
  }
  dot(p, [cx, cy], 'O', -16, -10, COL.text);
  caption(p, s.t < 1 ? 'Đưa đường thẳng a lại gần tâm O' : 'So sánh khoảng cách d từ tâm đến đường thẳng với bán kính R', 26);
  if (s.done) formulaLine(p, s.verdict, 466);
}

export interface TangentScene {
  R: number;
  om: number;
  length: string;
  t: number;
  done: boolean;
}

export function drawTangents(p: p5, s: TangentScene) {
  drawPaper(p);
  const u = Math.min(520 / (s.R + s.om), 172 / s.R);
  const r = s.R * u;
  const cx = 400 - ((s.om - s.R) * u) / 2;
  const cy = 244;
  const M = [cx + s.om * u, cy] as const;
  const half = (Math.acos(s.R / s.om) * 180) / Math.PI;
  const [A, B] = [pol(cx, cy, r, half), pol(cx, cy, r, -half)];
  const O = [cx, cy] as const;
  circ(p, cx, cy, r, COL.b, 3.5, '#FFFFFF');
  seg(p, O, M, COL.ink, 3);
  const k = ease(clamp01(s.t));
  seg(p, M, A, COL.a, 4, k);
  seg(p, M, B, COL.a, 4, k);
  if (s.t >= 1) {
    seg(p, O, A, COL.b, 3, clamp01(s.t - 1));
    seg(p, O, B, COL.b, 3, clamp01(s.t - 1));
  }
  if (s.done) {
    angleAt(p, A, O, M, '', COL.text, 26);
    angleAt(p, B, O, M, '', COL.text, 26);
    segLabel(p, M, A, s.length, COL.aText, 20, -26);
    segLabel(p, O, A, `${s.R} cm`, COL.bText, -30, -6, 15);
  }
  segLabel(p, O, M, `${s.om} cm`, COL.ink, 0, 20, 15);
  if (s.t >= 1) {
    dot(p, A, 'A', -4, -20, COL.aText);
    dot(p, B, 'B', -4, 22, COL.aText);
  }
  dot(p, O, 'O', -18, 0, COL.text);
  dot(p, M, 'M', 18, 0, COL.text);
  caption(p, s.t < 1 ? 'Từ M kẻ hai tiếp tuyến với đường tròn' : 'Tiếp tuyến vuông góc với bán kính tại tiếp điểm', 28);
  if (s.done) formulaLine(p, `MA = MB ${s.length.startsWith('≈') ? s.length : `= ${s.length}`}`, 462);
}
