import type p5 from 'p5';
import { CHR, chromosome, fly, gridSpots } from '@/lib/draw/bio';
import { COL } from '@/lib/draw/colors';
import { arrow, caption, clamp01, ease, formulaLine, lerp } from '@/lib/draw/geometry';
import { halo } from '@/lib/draw/math9';
import { txt } from '@/lib/draw/primary';
import { drawPaper } from '@/lib/draw/scene';

/** Hai chiếc NST tương đồng, mỗi chiếc mang gene thân (B/b) và gene cánh (V/v) */
function pair(p: p5, x: number, y: number, h: number, a: string, b: string) {
  [a, b].forEach((g, i) => one(p, x + (i ? 15 : -15), y, h, g, i ? CHR.bo : CHR.me, i ? 1 : -1));
}
function one(p: p5, x: number, y: number, h: number, g: string, col: string, side: number) {
  chromosome(p, x, y, h, col, { w: 12 });
  [...g].forEach((c, j) => {
    const yy = y + (j ? 0.34 : -0.24) * h;
    p.stroke(COL.text);
    p.strokeWeight(3);
    p.line(x - 7, yy, x + 7, yy);
    halo(p, c, x + side * 19, yy, { size: 16, col: COL.text });
  });
}

export interface LinkScene {
  /** hai chiếc NST của ruồi đực */
  g1: string;
  g2: string;
  classes: readonly { grey: boolean; long: boolean; name: string; ratio: string }[];
  /** 0..1 tạo giao tử, 1..2 thụ tinh */
  t: number;
  started: boolean;
  done: boolean;
  result: string;
}

export function drawLinkage(p: p5, s: LinkScene) {
  drawPaper(p);
  const [u, v] = [ease(clamp01(s.t)), ease(clamp01(s.t - 1))];
  fly(p, 90, 130, 74, true, true);
  pair(p, 210, 130, 104, s.g1, s.g2);
  txt(p, '♂', 90, 74, { size: 20, col: COL.bText });
  txt(p, '×', 330, 130, { size: 30, col: COL.ink });
  fly(p, 450, 130, 74, false, false);
  pair(p, 570, 130, 104, 'bv', 'bv');
  txt(p, '♀', 450, 74, { size: 20, col: COL.aText });
  if (u > 0) {
    // hai gene trên cùng một NST đi cùng nhau về giao tử
    [s.g1, s.g2].forEach((g, i) => {
      const x = lerp(210 + (i ? 15 : -15), 130 + i * 250, v);
      const y = lerp(lerp(130, 252, u), 358, v);
      if (v > 0) one(p, lerp(570, x + 46, v), lerp(lerp(130, 252, u), 358, v), 74, 'bv', CHR.me, 1);
      one(p, lerp(x, x + (i ? 60 : -60) * (1 - v), u), y, 74, g, i ? CHR.bo : CHR.me, -1);
    });
  }
  if (v >= 0.6) {
    s.classes.forEach((c, i) => {
      const x = 240 + i * 250;
      fly(p, x, 344, 56, c.grey, c.long);
      txt(p, c.name, x - 42, 428, { size: 16 });
    });
    arrow(p, 560, 356, 610, 356, COL.ink, { weight: 3, head: 11, k: clamp01((v - 0.6) * 2.5) });
    txt(p, '1 : 1', 684, 356, { size: 34, col: COL.ink });
  }
  caption(p, !s.started ? 'Gene thân (B, b) và gene cánh (V, v) cùng nằm trên một NST' : s.t < 1 ? 'Hai gene trên một NST cùng đi về một giao tử' : 'Ruồi cái chỉ cho một loại giao tử bv', 32);
  if (s.done) formulaLine(p, s.result, 462);
}

export interface CountsScene {
  classes: readonly { grey: boolean; long: boolean; name: string; n: number }[];
  t: number;
  started: boolean;
  done: boolean;
  result: string;
}

export function drawLinkCounts(p: p5, s: CountsScene) {
  drawPaper(p);
  const k = clamp01(s.t);
  const max = Math.max(...s.classes.map((c) => c.n));
  s.classes.forEach((c, i) => {
    const x = 110 + i * 194;
    const sh = ease(k);
    const shown = Math.round(c.n * sh);
    const { at, s: sz } = gridSpots(Math.max(1, Math.min(60, Math.round((c.n / max) * 40))), x - 82, 72, 164, 190);
    if (c.n > 0) at.forEach(([a, b], j) => j < sh * at.length && fly(p, a, b, Math.min(26, sz * 0.62), c.grey, c.long));
    p.noStroke();
    p.fill(COL.track);
    p.rect(x - 26, 276, 52, 112, 5);
    p.fill(c.n ? COL.ink : COL.track);
    p.rect(x - 26, 388 - (112 * shown) / max, 52, (112 * shown) / max, 5);
    txt(p, String(shown), x + 34, 380, { size: 17, col: COL.ink, align: 'left' });
    txt(p, c.name, x, 408, { size: 15 });
  });
  caption(p, !s.started ? 'Phân loại đời con theo màu thân và độ dài cánh' : s.done ? 'So sánh với hai khả năng: 1 : 1 hoặc 1 : 1 : 1 : 1' : 'Đếm số ruồi của từng kiểu hình', 32);
  if (s.done) formulaLine(p, s.result, 456);
}
