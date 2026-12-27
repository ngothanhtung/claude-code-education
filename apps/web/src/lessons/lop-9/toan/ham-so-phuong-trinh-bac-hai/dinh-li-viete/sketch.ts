import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { TINT, caption, clamp01, formulaLine } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { brace, braceRight, txt } from '@/lib/draw/primary';
import { fmt } from '@/lib/format';

export interface SumProductScene {
  S: number;
  P: number;
  /** số lớn, số bé (giá trị) và chữ */
  big: number;
  small: number;
  names: readonly [string, string];
  /** 0..1 thử dần cạnh từ 0 đến số bé */
  t: number;
  done: boolean;
}

/** Hình chữ nhật có hai cạnh x và S − x: tổng không đổi, diện tích thay đổi cho tới khi bằng P */
export function drawSumProduct(p: p5, s: SumProductScene) {
  drawPaper(p);
  const x = s.small * clamp01(s.t);
  const y = s.S - x;
  const u = Math.min(560 / s.S, 250 / Math.max(s.small, s.S / 4));
  const [x0, y0] = [400 - (s.S * u) / 2, 118];
  // đoạn thẳng dài S chia thành hai phần
  p.strokeWeight(8);
  p.stroke(COL.b);
  p.line(x0, y0, x0 + y * u, y0);
  p.stroke(COL.a);
  p.line(x0 + y * u, y0, x0 + s.S * u, y0);
  brace(p, x0, x0 + s.S * u, y0 - 10, `Tổng ${s.S}`, COL.ink);
  p.stroke(COL.ink);
  p.strokeWeight(2.5);
  p.fill(s.done ? TINT.a : TINT.ink);
  p.rect(x0, y0 + 26, y * u, x * u);
  const name = (v: number, i: 0 | 1) => (s.done ? s.names[i] : fmt(v, 1));
  if (x * u > 34) braceRight(p, x0 + y * u + 6, y0 + 26, y0 + 26 + x * u, name(x, 1), COL.aText);
  if (x * u > 30) txt(p, `diện tích ${s.done ? s.P : fmt(x * y, 1)}`, x0 + (y * u) / 2, y0 + 26 + (x * u) / 2, { size: 20, col: COL.ink });
  brace(p, x0, x0 + y * u, y0 + 34 + x * u, name(y, 0), COL.bText, false);
  caption(p, s.done ? 'Diện tích bằng đúng tích đã cho' : `Hai cạnh có tổng ${s.S}, tìm lúc diện tích bằng ${s.P}`, 28);
  if (s.done) formulaLine(p, s.names[0].startsWith('≈') ? `Hai số ${s.names[0]} và ${s.names[1]}` : `${s.names[0]} + ${s.names[1]} = ${s.S};  ${s.names[0]} × ${s.names[1]} = ${s.P}`, 470);
}
