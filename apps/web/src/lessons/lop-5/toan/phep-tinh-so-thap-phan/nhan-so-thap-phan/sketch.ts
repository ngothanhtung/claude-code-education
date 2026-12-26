import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, formulaLine } from '@/lib/draw/geometry';
import { drawPaper, labelBox } from '@/lib/draw/scene';
import { TONE, txt } from '@/lib/draw/primary';
import { f5 } from '@/lib/num5';

export interface AreaScene {
  /** hai cạnh tính bằng đề-xi-mét (số nguyên) */
  A: number;
  B: number;
  /** 0..1 đếm từng hàng ô 1 dm², 1..2 gộp 100 ô thành 1 m² */
  t: number;
  done: boolean;
}

export function drawArea(p: p5, s: AreaScene) {
  drawPaper(p);
  const { A, B } = s;
  const sc = Math.min(620 / A, 270 / B, 13); // điểm ảnh cho 1 dm
  const w = A * sc;
  const h = B * sc;
  const x = 420 - w / 2;
  const y = 82 + (270 - h) / 2;

  p.noStroke();
  p.fill(255);
  p.rect(x, y, w, h);
  const rows = s.t >= 1 ? B : Math.floor(B * clamp01(s.t) + 1e-9);
  p.fill(TONE.a.fill);
  p.rect(x, y + h - rows * sc, w, rows * sc);
  p.stroke('#D98F8B');
  p.strokeWeight(0.7);
  for (let i = 1; i < A; i++) p.line(x + i * sc, y, x + i * sc, y + h);
  for (let j = 1; j < B; j++) p.line(x, y + h - j * sc, x + w, y + h - j * sc);

  // các hình vuông 1 m² (100 ô) nằm trọn trong hình
  const k = clamp01(s.t - 1);
  const mA = Math.floor(A / 10);
  const mB = Math.floor(B / 10);
  const squares = Math.floor(mA * mB * k + 1e-9);
  for (let n = 0; n < squares; n++) {
    const i = n % mA;
    const j = Math.floor(n / mA);
    p.fill(TONE.ink.fill);
    p.stroke(COL.ink);
    p.strokeWeight(2);
    p.rect(x + i * 10 * sc, y + h - (j + 1) * 10 * sc, 10 * sc, 10 * sc);
    txt(p, '1 m²', x + (i + 0.5) * 10 * sc, y + h - (j + 0.5) * 10 * sc, { size: 17, col: COL.ink });
  }
  p.noFill();
  p.stroke(COL.a);
  p.strokeWeight(2.5);
  p.rect(x, y, w, h);
  labelBox(p, x + w / 2, y + h + 20, `${f5(A / 10)} m = ${A} dm`, COL.aText, 16);
  labelBox(p, x - 60, y + h / 2, `${f5(B / 10)} m`, COL.bText, 16);
  labelBox(p, x - 60, y + h / 2 + 24, `= ${B} dm`, COL.bText, 16);

  if (s.t === 0) caption(p, 'Mỗi ô vuông nhỏ có cạnh 1 dm, diện tích 1 dm²');
  else if (s.t < 1) caption(p, `Mỗi hàng có ${A} ô, đã đếm ${rows} hàng`);
  else if (!s.done) caption(p, `${A} × ${B} = ${f5(A * B)} ô, tức là ${f5(A * B)} dm²`);
  else caption(p, `${f5(A * B)} dm² = ${f5((A * B) / 100)} m²`);
  if (s.t >= 1) txt(p, `${A} × ${B} = ${f5(A * B)} (dm²)`, 400, 416, { size: 20, col: COL.muted });
  formulaLine(p, `${f5(A / 10)} × ${f5(B / 10)} = ${s.done ? f5((A * B) / 100) : '?'} (m²)`, 458);
}
