import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01 } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';

export interface TallyScene {
  relative: boolean;
  values: readonly number[];
  /** dãy số liệu ban đầu, mỗi phần tử là chỉ số của giá trị */
  data: readonly number[];
  xName: string;
  /** chữ trên đầu cột khi đã đếm xong */
  labels: readonly string[];
  /** 0..1 đếm từng số liệu */
  t: number;
  done: boolean;
}

export function drawTally(p: p5, s: TallyScene) {
  drawPaper(p);
  const n = s.data.length;
  const at = Math.min(n, Math.floor(clamp01(s.t) * n + 1e-6));
  // dãy số liệu ở trên, đếm tới đâu mờ tới đó
  const per = Math.min(n, 20);
  const cell = 34;
  s.data.forEach((d, i) => {
    const row = Math.floor(i / per);
    const inRow = Math.min(per, n - row * per);
    const x = 400 + ((i % per) - (inRow - 1) / 2) * cell;
    const y = 66 + row * 32;
    p.stroke(i === at - 1 && !s.done ? COL.a : COL.inkLine);
    p.strokeWeight(i === at - 1 && !s.done ? 3 : 1.2);
    p.fill(i < at ? '#EEF1F7' : '#FFFFFF');
    p.rect(x - 15, y - 14, 30, 28, 5);
    txt(p, String(s.values[d]), x, y, { size: 16, col: i < at ? COL.muted : COL.text });
  });

  const counts = s.values.map((_, i) => s.data.slice(0, at).filter((d) => d === i).length);
  const max = Math.max(...s.values.map((_, i) => s.data.filter((d) => d === i).length), 1);
  const rows = Math.ceil(n / per);
  const base = 422;
  const top = 66 + rows * 32 + 30;
  const u = (base - top) / max;
  const step = 118;
  const left = 400 - 2 * step;
  p.stroke(COL.text);
  p.strokeWeight(2);
  p.line(left - 70, base, left + 4 * step + 70, base);
  s.values.forEach((v, i) => {
    const x = left + i * step;
    const h = counts[i] * u;
    if (h > 0) {
      p.stroke(COL.b);
      p.strokeWeight(2);
      p.fill('#9FD9CF');
      p.rect(x - 32, base - h, 64, h);
    }
    txt(p, String(v), x, base + 20, { size: 18 });
    if (counts[i] > 0 || s.done) txt(p, s.done ? s.labels[i] : String(counts[i]), x, base - h - 15, { size: 17, col: COL.bText });
  });
  txt(p, s.xName, 400, base + 50, { size: 16, col: COL.muted });
  caption(p, s.t === 0 ? `Số liệu thu được: ${n} số` : s.done ? (s.relative ? 'Biểu đồ tần số tương đối dạng cột' : 'Biểu đồ tần số dạng cột') : 'Đếm lần lượt từng số liệu', 26);
}
