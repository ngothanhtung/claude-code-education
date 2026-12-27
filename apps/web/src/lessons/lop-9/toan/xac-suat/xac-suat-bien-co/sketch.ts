import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, formulaLine } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';

/** Mặt xúc xắc có v chấm */
function die(p: p5, cx: number, cy: number, v: number, size: number, col: string) {
  p.stroke(col);
  p.strokeWeight(2);
  p.fill(255);
  p.rect(cx - size / 2, cy - size / 2, size, size, size * 0.18);
  p.noStroke();
  p.fill(col);
  const d = size * 0.26;
  const at: Record<number, [number, number][]> = {
    1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
  };
  for (const [x, y] of at[v]) p.circle(cx + x * d, cy + y * d, size * 0.17);
}

export interface EventScene {
  dice: boolean;
  n: number;
  /** kết quả (tổng hai xúc xắc, hoặc số trên thẻ) có thuận lợi không */
  good: (v: number) => boolean;
  event: string;
  count: number;
  result: string;
  t: number;
  done: boolean;
}

export function drawEvent(p: p5, s: EventScene) {
  drawPaper(p);
  const total = s.dice ? 36 : s.n;
  const at = Math.floor(clamp01(s.t) * total + 1e-6);
  let found = 0;
  const cell = (x: number, y: number, w: number, h: number, v: number, i: number) => {
    const seen = i < at;
    const ok = seen && s.good(v);
    if (ok) found++;
    p.stroke(ok ? COL.a : '#B9C4DA');
    p.strokeWeight(ok ? 2.5 : 1.2);
    p.fill(ok ? '#F4A9A6' : seen ? '#EEF1F7' : '#FFFFFF');
    p.rect(x, y, w, h, 5);
    txt(p, String(v), x + w / 2, y + h / 2, { size: 19, col: ok ? COL.aText : seen ? COL.muted : COL.text });
  };
  if (s.dice) {
    const [w, h, x0, y0] = [64, 46, 130, 122];
    for (let j = 0; j < 6; j++) die(p, x0 + (j + 0.5) * w, y0 - 26, j + 1, 34, COL.b);
    for (let i = 0; i < 6; i++) {
      die(p, x0 - 28, y0 + (i + 0.5) * h, i + 1, 34, COL.ink);
      for (let j = 0; j < 6; j++) cell(x0 + j * w + 2, y0 + i * h + 2, w - 4, h - 4, i + j + 2, i * 6 + j);
    }
  } else {
    const per = s.n > 24 ? 6 : 5;
    const rows = Math.ceil(s.n / per);
    const h = Math.min(56, 320 / rows);
    const y0 = 238 - (rows * h) / 2;
    for (let i = 0; i < s.n; i++) cell(310 - (per * 72) / 2 + (i % per) * 72 + 4, y0 + Math.floor(i / per) * h + 3, 64, h - 6, i + 1, i);
  }
  const x = 660;
  txt(p, 'Biến cố E', x, 130, { size: 17, col: COL.muted });
  txt(p, s.event, x, 158, { size: 18, col: COL.ink });
  txt(p, 'Kết quả đã xét', x, 212, { size: 17, col: COL.muted });
  txt(p, `${at}/${total}`, x, 242, { size: 26, col: COL.bText });
  txt(p, 'Thuận lợi', x, 296, { size: 17, col: COL.muted });
  txt(p, String(found), x, 326, { size: 30, col: COL.aText });
  caption(p, s.dice ? 'Mỗi ô là một kết quả, số trong ô là tổng số chấm' : 'Xét từng thẻ, tô các thẻ thuận lợi cho biến cố', 30);
  if (s.done) formulaLine(p, s.result, 446);
}
