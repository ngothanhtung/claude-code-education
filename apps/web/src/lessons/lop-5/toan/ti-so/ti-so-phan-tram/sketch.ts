import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01 } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { TONE, expr, gridRect, tape, txt } from '@/lib/draw/primary';
import { f5 } from '@/lib/num5';

export interface RatioScene {
  percentForm: boolean;
  a: number;
  b: number;
  /** thương viết đến 4 chữ số thập phân, và số phần trăm tương ứng */
  q: number;
  percent: number;
  exact: boolean;
  t: number;
  done: boolean;
}

export function drawRatio(p: p5, s: RatioScene) {
  drawPaper(p);
  if (s.percentForm) drawPercent(p, s);
  else drawPair(p, s);
}

/** Hai sơ đồ đoạn thẳng gồm các phần bằng nhau: mỗi phần là một bạn */
function drawPair(p: p5, s: RatioScene) {
  const { a, b } = s;
  const unit = Math.min(56, 560 / Math.max(a, b));
  const x = 170;
  const na = Math.floor(a * clamp01(s.t) + 1e-9);
  const nb = Math.floor(b * clamp01(s.t - 1) + 1e-9);
  txt(p, 'Bạn nữ', x - 18, 118, { size: 18, col: COL.aText, align: 'right' });
  txt(p, 'Bạn nam', x - 18, 196, { size: 18, col: COL.bText, align: 'right' });
  tape(p, x, 118, unit, a, 'a', na, 38);
  tape(p, x, 196, unit, b, 'b', nb, 38);
  if (s.t >= 1) txt(p, `${a} bạn`, x + a * unit + 14, 118, { size: 17, col: COL.aText, align: 'left' });
  if (s.done) txt(p, `${b} bạn`, x + b * unit + 14, 196, { size: 17, col: COL.bText, align: 'left' });
  caption(p, s.t === 0 ? 'Mỗi ô là một bạn' : s.done ? `Số bạn nữ so với số bạn nam: ${a} so với ${b}` : s.t < 1 ? 'Đếm số bạn nữ' : 'Đếm số bạn nam');
  expr(p, s.done ? [`${a} : ${b}`, 'hay', [a, b]] : ['?'], 400, 310, { size: 34 });
  if (s.done) {
    txt(p, 'Tỉ số của số bạn nữ và số bạn nam', 400, 376, { size: 18, col: COL.muted, bold: false });
    txt(p, `Số bạn nữ bằng ${a}/${b} số bạn nam`, 400, 424, { size: 20 });
  }
}

/** Bên trái: cả lớp; bên phải: lưới 100 ô */
function drawPercent(p: p5, s: RatioScene) {
  const { a, b } = s;
  const cols = b <= 20 ? 5 : 10;
  const rows = Math.ceil(b / cols);
  const step = Math.min(27, 250 / rows, 280 / cols);
  const x0 = 190 - ((cols - 1) * step) / 2;
  const y0 = 208 - ((rows - 1) * step) / 2;
  const picked = Math.floor(a * clamp01(s.t) + 1e-9);
  for (let i = 0; i < b; i++) {
    const on = i < picked;
    p.stroke(on ? TONE.a.line : '#B9C4DA');
    p.strokeWeight(1.5);
    p.fill(on ? TONE.a.fill : '#FFFFFF');
    p.circle(x0 + (i % cols) * step, y0 + Math.floor(i / cols) * step, step * 0.76);
  }
  txt(p, `${a} trong ${b} bạn`, 190, 362, { size: 18, col: COL.aText });

  const k = clamp01(s.t - 1);
  gridRect(p, 470, 78, 260, 260, 10, 10, s.percent * k, { tone: 'a' });
  txt(p, s.done ? `${s.exact ? '' : 'khoảng '}${f5(s.percent, 2)} trong 100 ô` : 'Lưới 100 ô', 600, 362, { size: 18, col: COL.aText });

  caption(p, s.t === 0 ? `Cả lớp có ${b} bạn` : s.t < 1 ? 'Đếm số bạn thích bơi' : s.done ? `Cứ 100 phần thì có ${s.exact ? '' : 'khoảng '}${f5(s.percent, 2)} phần` : 'Tô phần tương ứng trên lưới 100 ô');
  txt(p, s.done ? `${a} : ${b} = ${f5(s.q, 4)}${s.exact ? '' : '…'} = ${f5(s.percent, 2)}%` : `${a} : ${b} = ?`, 400, 436, { size: 28 });
}
