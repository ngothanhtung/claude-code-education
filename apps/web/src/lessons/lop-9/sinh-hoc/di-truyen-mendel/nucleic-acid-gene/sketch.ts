import type p5 from 'p5';
import { BASE_COL, helix, strand } from '@/lib/draw/bio';
import { COL } from '@/lib/draw/colors';
import { arrow, caption, clamp01, formulaLine } from '@/lib/draw/geometry';
import { txt } from '@/lib/draw/primary';
import { drawPaper, spanArrow } from '@/lib/draw/scene';

export interface PairScene {
  seq: string;
  comp: string;
  /** số cặp đã ghép (0..độ dài) */
  t: number;
  started: boolean;
  done: boolean;
  result: string;
}

export function drawPairing(p: p5, s: PairScene) {
  drawPaper(p);
  const w = Math.min(56, 640 / s.seq.length);
  const x0 = 400 - (w * s.seq.length) / 2;
  const h = 62;
  txt(p, 'Mạch 1', x0 - 12, 158, { size: 16, col: COL.ink, align: 'right' });
  strand(p, s.seq, x0, 158, { w, h });
  strand(p, s.comp, x0, 158 + 2 * h + 6, { w, h, down: false, col: COL.b, shown: s.done ? s.seq.length : s.t });
  txt(p, 'Mạch 2', x0 - 12, 158 + 2 * h + 6, { size: 16, col: COL.bText, align: 'right' });
  [...s.seq].forEach((b, i) => {
    if (i + 1 > s.t && !s.done) return;
    // số liên kết hydrogen: A–T hai, G–C ba
    const n = b === 'A' || b === 'T' ? 2 : 3;
    p.stroke(COL.text);
    p.strokeWeight(2);
    for (let j = 0; j < n; j++) {
      const y = 158 + h + (j - (n - 1) / 2) * 5 + 1;
      p.line(x0 + (i + 0.5) * w - 7, y, x0 + (i + 0.5) * w + 7, y);
    }
  });
  [['A', 'T', '2 liên kết hydrogen'], ['G', 'C', '3 liên kết hydrogen']].forEach(([a, b, n], i) => {
    const x = 190 + i * 300;
    for (const [c, dx] of [[a, 0], [b, 46]] as const) {
      p.noStroke();
      p.fill(BASE_COL[c]);
      p.rect(x + dx - 15, 366, 30, 30, 6);
      txt(p, c, x + dx, 381, { size: 18, col: '#FFFFFF' });
    }
    txt(p, n, x + 72, 381, { size: 15, col: COL.muted, align: 'left' });
  });
  caption(p, !s.started ? 'Mỗi base trên mạch 1 chỉ khớp với một loại base trên mạch 2' : s.done ? 'Hai mạch bổ sung cho nhau suốt chiều dài phân tử' : 'Ghép từng nucleotide: A với T, G với C');
  if (s.done) formulaLine(p, s.result, 450);
}

export interface CountScene {
  /** phần (0..1) hoặc số lượng của A, T, G, C dùng để vẽ cột */
  values: readonly [number, number, number, number];
  labels: readonly [string, string, string, string];
  /** 0..1 cột A và T, 1..2 cột G và C, 2..3 chiều dài */
  t: number;
  started: boolean;
  done: boolean;
  span?: string;
  result: string;
}

export function drawCounts(p: p5, s: CountScene) {
  drawPaper(p);
  helix(p, 90, 710, 120, 34, 124, s.done ? 0 : (performance.now() / 1000) * (s.started ? 0.8 : 0));
  if (s.span && s.t >= 2) spanArrow(p, 90, 710, 178, s.done ? s.span : 'L = ?');
  arrow(p, 90, 74, 214, 74, COL.muted, { weight: 2, head: 9 });
  txt(p, '1 chu kì xoắn: 10 cặp, 3,4 nm', 224, 74, { size: 14, col: COL.muted, align: 'left' });
  const max = Math.max(...s.values);
  ['A', 'T', 'G', 'C'].forEach((b, i) => {
    const k = i === 0 ? 1 : i === 1 ? clamp01(s.t) : clamp01(s.t - 1);
    const x = 172 + i * 132 + (i > 1 ? 28 : 0);
    const h = 156 * (s.values[i] / max) * k;
    p.noStroke();
    p.fill(COL.track);
    p.rect(x, 230, 72, 164, 6);
    p.fill(BASE_COL[b]);
    p.rect(x, 394 - h, 72, h, 6);
    txt(p, b, x + 36, 412, { size: 20, col: BASE_COL[b] });
    if (k >= 1) txt(p, s.labels[i], x + 36, 394 - h - 13 < 220 ? 216 : 394 - h - 13, { size: 16, col: BASE_COL[b] });
  });
  caption(p, !s.started ? 'Phân tử DNA gồm hai mạch xoắn quanh một trục' : s.t < 1 ? 'A luôn bắt cặp với T nên số T bằng số A' : s.t < 2 ? 'Số còn lại chia đều cho G và C' : 'Trên hai mạch: A = T, G = C');
  if (s.done) formulaLine(p, s.result, 462);
}
