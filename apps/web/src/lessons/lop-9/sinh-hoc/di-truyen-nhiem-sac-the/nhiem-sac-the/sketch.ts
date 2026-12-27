import type p5 from 'p5';
import { CHR, chromosome, helix, karyotype } from '@/lib/draw/bio';
import { COL } from '@/lib/draw/colors';
import { arrow, caption, clamp01, ease, formulaLine } from '@/lib/draw/geometry';
import { txt } from '@/lib/draw/primary';
import { drawPaper } from '@/lib/draw/scene';

export interface SetScene {
  pairs: number;
  human: boolean;
  t: number;
  started: boolean;
  done: boolean;
  result: string;
}

export function drawSet(p: p5, s: SetScene) {
  drawPaper(p);
  karyotype(p, { groups: Array.from({ length: s.pairs }, () => [CHR.me, CHR.bo]), k: s.done ? 1 : clamp01(s.t), xy: s.human });
  p.noStroke();
  p.fill(CHR.me);
  p.circle(300, 428, 12);
  p.fill(CHR.bo);
  p.circle(440, 428, 12);
  txt(p, 'từ mẹ', 314, 428, { size: 14, align: 'left' });
  txt(p, 'từ bố', 454, 428, { size: 14, align: 'left' });
  caption(p, !s.started ? 'Các nhiễm sắc thể nằm trong nhân tế bào' : s.done ? 'Mỗi cặp tương đồng gồm một chiếc từ bố, một chiếc từ mẹ' : 'Xếp các nhiễm sắc thể giống nhau về hình dạng, kích thước thành cặp');
  if (s.done) formulaLine(p, s.result, 464);
}

export interface StructureScene {
  t: number;
  started: boolean;
  done: boolean;
  result: string;
}

/** Từ NST kép ở kì giữa đến sợi nhiễm sắc và phân tử DNA quấn quanh protein */
export function drawStructure(p: p5, s: StructureScene) {
  drawPaper(p);
  const [a, b, c] = [ease(clamp01(s.t)), ease(clamp01(s.t - 1)), ease(clamp01(s.t - 2))];
  chromosome(p, 150, 240, 280, COL.ink, { dup: true, w: 40 });
  txt(p, 'NST kép', 150, 428, { size: 16, col: COL.ink });
  if (a > 0) {
    arrow(p, 290, 190, 196, 218, COL.a, { weight: 3, head: 12, k: a });
    txt(p, 'tâm động', 296, 186, { size: 16, col: COL.aText, align: 'left' });
    arrow(p, 290, 124, 182, 144, COL.b, { weight: 3, head: 12, k: a });
    txt(p, 'chromatid', 296, 120, { size: 16, col: COL.bText, align: 'left' });
  }
  if (b > 0) {
    // sợi nhiễm sắc: chuỗi hạt protein quấn DNA
    const n = Math.round(6 * b);
    arrow(p, 196, 330, 262, 330, COL.muted, { weight: 2.5, head: 10, k: b });
    p.noFill();
    p.stroke(COL.ink);
    p.strokeWeight(3);
    p.line(280, 330, 280 + n * 42, 330);
    for (let i = 0; i < n; i++) {
      const x = 300 + i * 42;
      p.noStroke();
      p.fill('#E8A23A');
      p.circle(x, 330, 32);
      p.noFill();
      p.stroke(COL.ink);
      p.strokeWeight(3);
      p.arc(x, 330, 36, 14, 0, Math.PI);
      p.arc(x, 324, 34, 12, 0, Math.PI);
    }
    txt(p, 'DNA quấn quanh protein', 405, 372, { size: 15, col: COL.restText });
  }
  if (c > 0) {
    arrow(p, 530, 330, 566, 330, COL.muted, { weight: 2.5, head: 10, k: c });
    helix(p, 576, 576 + 190 * c, 330, 26, 96);
    txt(p, 'phân tử DNA', 672, 384, { size: 15, col: COL.ink });
    // vị trí gene trên NST
    p.stroke(COL.mark);
    p.strokeWeight(6);
    for (const x of [129, 171]) p.line(x - 18, 306, x + 18, 306);
    txt(p, 'Gene là một đoạn DNA, nằm ở vị trí xác định trên NST', 520, 246, { size: 14, col: COL.muted });
  }
  caption(p, !s.started ? 'Nhiễm sắc thể kép ở kì giữa của nguyên phân' : s.t < 1 ? 'Hai chromatid dính nhau ở tâm động' : s.t < 2 ? 'NST cấu tạo từ DNA và protein' : 'Tháo xoắn NST sẽ thấy phân tử DNA mang gene');
  if (s.done) formulaLine(p, s.result, 458);
}
