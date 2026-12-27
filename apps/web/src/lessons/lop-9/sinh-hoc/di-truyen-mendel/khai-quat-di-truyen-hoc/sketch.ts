import type p5 from 'p5';
import { CHR, chromosome, drawTrait, gridSpots } from '@/lib/draw/bio';
import { COL } from '@/lib/draw/colors';
import { arrow, caption, clamp01, ease, formulaLine, lerp } from '@/lib/draw/geometry';
import { txt } from '@/lib/draw/primary';
import { drawPaper } from '@/lib/draw/scene';
import type { TraitId } from '@/lib/genetics';

export interface GenotypeScene {
  trait: TraitId;
  /** hai allele, ví dụ ['A', 'a'] */
  alleles: readonly [string, string];
  pheno: string;
  /** 0..1 đọc hai allele, 1..2 phân li về giao tử */
  t: number;
  started: boolean;
  done: boolean;
  result: string;
}

export function drawGenotype(p: p5, s: GenotypeScene) {
  drawPaper(p);
  const u = ease(clamp01(s.t - 1));
  const shown = clamp01(s.t * 2);
  // tế bào cơ thể có cặp NST tương đồng mang cặp allele
  p.fill('#FFF6E3');
  p.stroke('#D2AE6D');
  p.strokeWeight(3);
  p.ellipse(290, 230, 250, 290);
  s.alleles.forEach((a, i) => {
    const col = i === 0 ? CHR.me : CHR.bo;
    const x = 290 + (i ? 42 : -42);
    chromosome(p, x, 230, 190, col, { w: 20 });
    if (shown > i / 2) {
      p.stroke('#FFFFFF');
      p.strokeWeight(2);
      p.fill(COL.text);
      p.circle(x, 178, 34);
      txt(p, a, x, 178, { size: 20, col: '#FFFFFF' });
    }
    // giao tử
    if (u > 0) {
      const gx = lerp(x, 640, u);
      const gy = lerp(230, i ? 320 : 140, u);
      p.fill('#FFF6E3');
      p.stroke('#D2AE6D');
      p.strokeWeight(3);
      p.ellipse(gx, gy, 110, 150);
      chromosome(p, gx, gy, 104, col, { w: 14 });
      p.stroke('#FFFFFF');
      p.fill(COL.text);
      p.circle(gx, gy - 28, 26);
      txt(p, a, gx, gy - 28, { size: 16, col: '#FFFFFF' });
    }
  });
  txt(p, 'gene trên cặp NST tương đồng', 290, 396, { size: 16, col: COL.muted });
  if (s.t >= 1) {
    arrow(p, 440, 200, 566, 158, COL.ink, { weight: 3, head: 13, k: u });
    arrow(p, 440, 262, 566, 304, COL.ink, { weight: 3, head: 13, k: u });
    txt(p, 'giao tử', 640, 412, { size: 16, col: COL.muted });
  }
  if (s.t >= 1 || s.done) {
    drawTrait(p, s.trait, s.pheno === 'D', 90, 210, 44);
    txt(p, 'kiểu hình', 90, 276, { size: 16, col: COL.muted });
  }
  caption(p, !s.started ? 'Mỗi gene có hai allele nằm trên hai NST tương đồng' : s.t < 1 ? 'Đọc cặp allele: đó là kiểu gene' : s.done ? 'Hai allele phân li, mỗi giao tử chỉ mang một allele' : 'Khi tạo giao tử, hai allele tách nhau ra');
  if (s.done) formulaLine(p, s.result, 458);
}

export interface OffspringScene {
  trait: TraitId;
  N: number;
  w: number;
  t: number;
  started: boolean;
  done: boolean;
  result: string;
}

export function drawOffspring(p: p5, s: OffspringScene) {
  drawPaper(p);
  drawTrait(p, s.trait, true, 320, 96, 32);
  drawTrait(p, s.trait, true, 480, 96, 32);
  txt(p, '×', 400, 96, { size: 30, col: COL.ink });
  txt(p, 'P:', 250, 96, { size: 20, col: COL.ink });
  arrow(p, 400, 126, 400, 156, COL.ink, { weight: 3, head: 11 });
  const grow = clamp01(s.t);
  const sort = ease(clamp01(s.t - 1));
  // thứ tự mọc xen kẽ, sau đó xếp thành hai nhóm
  const order = Array.from({ length: s.N }, (_, i) => i).sort((a, b) => ((a * 37) % 101) - ((b * 37) % 101));
  const white = new Set(order.slice(0, s.w));
  const { at, s: sz } = gridSpots(s.N, 60, 172, 680, 220);
  const like = gridSpots(s.N - s.w, 50, 190, 420, 196);
  const diff = gridSpots(s.w, 510, 190, 240, 196);
  let [a, b] = [0, 0];
  for (let i = 0; i < s.N; i++) {
    const isW = white.has(i);
    const to = isW ? diff.at[b++] : like.at[a++];
    if (i >= grow * s.N) continue;
    const size = lerp(sz, isW ? diff.s : like.s, sort) * 0.42;
    drawTrait(p, s.trait, !isW, lerp(at[i][0], to[0], sort), lerp(at[i][1], to[1], sort), Math.min(26, size));
  }
  if (s.done) {
    txt(p, 'giống bố mẹ: di truyền', 260, 408, { size: 17, col: COL.bText });
    txt(p, 'khác bố mẹ: biến dị', 630, 408, { size: 17, col: COL.aText });
  }
  caption(p, !s.started ? 'Con cái có hoàn toàn giống bố mẹ không?' : s.t < 1 ? 'Đời con lần lượt xuất hiện' : s.done ? 'Di truyền và biến dị cùng xuất hiện trong sinh sản' : 'So sánh từng cây con với bố mẹ');
  if (s.done) formulaLine(p, s.result, 458);
}
