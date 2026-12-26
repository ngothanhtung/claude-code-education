import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { expr, gridRect, pie, txt } from '@/lib/draw/primary';

export interface MixedScene {
  decimal: boolean;
  w: number;
  n: number;
  d: number;
  /** số hình đã tô (0..w+1) */
  t: number;
  done: boolean;
}

export function drawMixed(p: p5, s: MixedScene) {
  drawPaper(p);
  const { w, n, d } = s;
  const count = w + 1;
  const size = Math.min(150, 680 / count - 20);
  const gap = 20;
  const x0 = 400 - (count * size + (count - 1) * gap) / 2;
  const cy = 160;
  for (let i = 0; i < count; i++) {
    const want = i < w ? d : n;
    const k = Math.max(0, Math.min(1, s.t - i));
    const filled = Math.round(want * k);
    const x = x0 + i * (size + gap);
    if (d === 100) gridRect(p, x, cy - size / 2, size, size, 10, 10, filled, { tone: i < w ? 'a' : 'b' });
    else pie(p, x + size / 2, cy, size / 2, d, filled, i < w ? 'a' : 'b');
    if (s.t >= i + 1 - 1e-9) {
      if (i < w) txt(p, '1', x + size / 2, cy + size / 2 + 26, { size: 24, col: COL.aText });
      else expr(p, [[n, d]], x + size / 2, cy + size / 2 + 34, { size: 22, col: COL.bText });
    }
  }

  const whole = { s: String(w), col: COL.aText };
  if (s.decimal) {
    expr(p, s.done ? [[w * d + n, d], '=', [w * d, d], '+', [n, d], '=', whole, [n, d]] : [[w * d + n, d], '=', '?'], 400, 366, { size: 34 });
  } else {
    expr(p, s.done ? [whole, '+', [n, d], '=', whole, [n, d]] : ['?'], 400, 366, { size: 34 });
  }
  if (s.t === 0) caption(p, `Mỗi hình chia thành ${d} phần bằng nhau`);
  else if (!s.done) caption(p, s.t < w ? 'Tô kín từng hình: mỗi hình là 1' : 'Hình cuối chỉ tô một phần');
  else caption(p, `Có ${w} hình tô kín và ${n} trong ${d} phần của một hình nữa`);
  if (s.done) txt(p, 'phần nguyên và phần phân số', 400, 444, { size: 17, col: COL.muted, bold: false });
}
