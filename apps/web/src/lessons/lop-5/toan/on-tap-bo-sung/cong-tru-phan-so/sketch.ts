import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, ease } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { TONE, expr, gridRect, txt } from '@/lib/draw/primary';

export interface FractionScene {
  plus: boolean;
  a: number;
  b: number;
  c: number;
  d: number;
  /** 0..1 quy đồng (kẻ thêm đường chia), 1..2 gộp hoặc bớt ô */
  t: number;
  done: boolean;
}

const RW = 200;
const RH = 130;

export function drawFractions(p: p5, s: FractionScene) {
  drawPaper(p);
  const { a, b, c, d, plus } = s;
  const M = b * d;
  const n1 = a * d;
  const n2 = c * b;
  const u = ease(clamp01(s.t));
  const v = clamp01(s.t - 1);
  const top = 66;

  // hình thứ nhất chia cột, hình thứ hai chia hàng: kẻ chồng lên nhau được cùng số ô
  gridRect(p, 120, top, RW, RH, b, d, n1, { tone: 'a', rowsK: u });
  turned(p, 480, top, s.b, s.d, s.c, u);
  txt(p, plus ? '+' : '−', 400, top + RH / 2, { size: 36 });

  const known = s.t >= 1;
  expr(p, known ? [[a, b], '=', [n1, M]] : [[a, b]], 220, 236, { size: 24, col: COL.aText });
  expr(p, known ? [[c, d], '=', [n2, M]] : [[c, d]], 580, 236, { size: 24, col: COL.bText });

  // kết quả
  const wholes = plus && n1 + n2 > M ? 2 : 1;
  const x0 = wholes === 2 ? 70 : 150;
  const y0 = 300;
  for (let i = 0; i < wholes; i++) resultGrid(p, s, x0 + i * (RW + 20), y0, i * M, v);
  const total = plus ? n1 + n2 : n1 - n2;
  expr(p, [[n1, M], plus ? '+' : '−', [n2, M], '=', s.done ? [total, M] : ['?', M]], wholes === 2 ? 640 : 560, y0 + RH / 2, { size: 28 });

  if (s.t === 0) caption(p, 'Hai phân số khác mẫu số: các phần không bằng nhau');
  else if (s.t <= 1) caption(p, `Quy đồng mẫu số: chia cả hai hình thành ${b} × ${d} = ${M} ô bằng nhau`);
  else if (!s.done) caption(p, plus ? 'Gộp các ô đã tô màu lại' : 'Bớt đi số ô của phân số thứ hai');
  else caption(p, plus ? `${n1} ô và ${n2} ô là ${total} ô` : `${n1} ô bớt ${n2} ô còn ${total} ô`);
}

/** Hình thứ hai: d hàng, tô c hàng, kẻ thêm b cột khi quy đồng */
function turned(p: p5, x: number, y: number, b: number, d: number, c: number, u: number) {
  const tone = TONE.b;
  p.noStroke();
  p.fill(255);
  p.rect(x, y, RW, RH);
  p.fill(tone.fill);
  p.rect(x, y, RW, (RH * c) / d);
  p.stroke(tone.line);
  p.strokeWeight(1.2);
  for (let j = 1; j < d; j++) p.line(x, y + (RH * j) / d, x + RW, y + (RH * j) / d);
  if (u > 0) for (let i = 1; i < b; i++) p.line(x + (RW * i) / b, y, x + (RW * i) / b, y + RH * u);
  p.noFill();
  p.strokeWeight(2);
  p.rect(x, y, RW, RH);
}

/** Hình kết quả: ô thứ n (tính cả hình trước) tô đỏ, xanh hoặc bị gạch bỏ */
function resultGrid(p: p5, s: FractionScene, x: number, y: number, offset: number, v: number) {
  const { a, b, c, d, plus } = s;
  const n1 = a * d;
  const n2 = c * b;
  const cw = RW / b;
  const ch = RH / d;
  const moved = Math.floor(n2 * v + 1e-9);
  for (let i = 0; i < b * d; i++) {
    const n = offset + i;
    const cx = x + Math.floor(i / d) * cw;
    const cy = y + (i % d) * ch;
    let fill = '#FFFFFF';
    let crossed = false;
    if (s.t >= 1) {
      if (n < n1) fill = TONE.a.fill;
      if (plus && n >= n1 && n < n1 + moved) fill = TONE.b.fill;
      if (!plus && n < n1 && n >= n1 - moved) crossed = true;
    }
    p.stroke(COL.ink);
    p.strokeWeight(1);
    p.fill(crossed ? '#F4F6FB' : fill);
    p.rect(cx, cy, cw, ch);
    if (crossed) {
      p.stroke(COL.bText);
      p.strokeWeight(1.8);
      p.line(cx + cw * 0.25, cy + ch * 0.25, cx + cw * 0.75, cy + ch * 0.75);
      p.line(cx + cw * 0.75, cy + ch * 0.25, cx + cw * 0.25, cy + ch * 0.75);
    }
  }
  p.noFill();
  p.stroke(COL.ink);
  p.strokeWeight(2.5);
  p.rect(x, y, RW, RH);
}
