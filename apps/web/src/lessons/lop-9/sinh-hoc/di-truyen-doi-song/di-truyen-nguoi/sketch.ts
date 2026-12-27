import type p5 from 'p5';
import { person, punnett } from '@/lib/draw/bio';
import { COL } from '@/lib/draw/colors';
import { arrow, caption, clamp01, ease, formulaLine } from '@/lib/draw/geometry';
import { halo } from '@/lib/draw/math9';
import { txt } from '@/lib/draw/primary';
import { drawPaper } from '@/lib/draw/scene';
import type { Cross } from '@/lib/genetics';

const stateOf = (g: string) => (g === 'aa' ? 'bị bệnh' : g === 'Aa' ? 'mang gene bệnh' : 'bình thường');
const tone = (g: string) => (g === 'aa' ? COL.a : g === 'Aa' ? COL.rest : COL.b);

export interface DiseaseScene {
  mother: string;
  father: string;
  cross: Cross;
  t: number;
  started: boolean;
  done: boolean;
  result: string;
}

export function drawDisease(p: p5, s: DiseaseScene) {
  drawPaper(p);
  const who = (x: number, g: string, male: boolean) => {
    person(p, x, 134, 88, male, tone(g));
    txt(p, `${male ? '♂' : '♀'} ${g}`, x, 204, { size: 20 });
    txt(p, stateOf(g), x, 230, { size: 14, col: COL.muted });
  };
  who(90, s.mother, false);
  who(230, s.father, true);
  p.stroke(COL.text);
  p.strokeWeight(2.5);
  p.line(138, 140, 182, 140);
  arrow(p, 160, 252, 160, 296, COL.ink, { weight: 3, head: 12 });
  txt(p, 'xác suất ở mỗi lần sinh', 160, 318, { size: 14, col: COL.muted });
  // tỉ lệ con bị bệnh
  const { rows, cols, cells } = s.cross;
  const total = rows.length * cols.length;
  const sick = cells.flat().filter((g) => g === 'aa').length;
  const k2 = ease(clamp01(s.t - 1));
  p.noStroke();
  p.fill(COL.b);
  p.rect(50, 338, 220, 26, 6);
  p.fill(COL.a);
  p.rect(50, 338, ((220 * sick) / total) * k2, 26, 6);
  if (s.done) {
    txt(p, `bị bệnh ${(100 * sick) / total}%`, 50, 384, { size: 15, col: COL.aText, align: 'left' });
    txt(p, `không bệnh ${100 - (100 * sick) / total}%`, 50, 408, { size: 15, col: COL.bText, align: 'left' });
  }
  const sz = Math.min(154, 308 / rows.length, 380 / cols.length);
  punnett(p, {
    x: 560 - (sz * cols.length) / 2, y: 250 - (sz * rows.length) / 2, s: sz, rows, cols, k: clamp01(s.t), size: 22,
    draw: (i, j, cx, cy) => {
      const g = cells[i][j];
      person(p, cx, cy - 22, Math.min(74, sz * 0.5), (i + j) % 2 === 1, tone(g));
      txt(p, g, cx, cy + sz * 0.24, { size: 20 });
      txt(p, stateOf(g), cx, cy + sz * 0.39, { size: 13, col: COL.muted });
    },
  });
  caption(p, !s.started ? 'Bệnh do allele lặn: chỉ người có kiểu gene aa bị bệnh' : s.t < 1 ? 'Ghép giao tử của mẹ và bố' : 'Người Aa không bệnh nhưng có thể truyền allele a cho con', 32);
  if (s.done) formulaLine(p, s.result, 456);
}

export interface AgeScene {
  ages: readonly number[];
  /** tỉ lệ 1 trên bao nhiêu trẻ */
  oneIn: readonly number[];
  cur: number;
  t: number;
  started: boolean;
  done: boolean;
  result: string;
}

export function drawAge(p: p5, s: AgeScene) {
  drawPaper(p);
  const [x0, y0, w, h] = [110, 390, 620, 300];
  const max = 30;
  const X = (i: number) => x0 + 60 + (i * (w - 100)) / (s.ages.length - 1);
  const Y = (oneIn: number) => y0 - (h * (1000 / oneIn)) / max;
  p.stroke(COL.inkLine);
  p.strokeWeight(1.5);
  for (let v = 0; v <= max; v += 5) {
    const y = y0 - (h * v) / max;
    p.stroke(COL.inkLine);
    p.line(x0, y, x0 + w, y);
    txt(p, String(v), x0 - 12, y, { size: 14, col: COL.muted, align: 'right' });
  }
  arrow(p, x0, y0, x0, 74, COL.text, { weight: 2, head: 9 });
  arrow(p, x0, y0, x0 + w + 24, y0, COL.text, { weight: 2, head: 9 });
  txt(p, 'số trẻ mắc hội chứng Down trong 1 000 trẻ', x0 + 14, 70, { size: 15, col: COL.muted, align: 'left' });
  txt(p, 'tuổi mẹ', x0 + w + 18, y0 + 42, { size: 15, col: COL.muted, align: 'right' });
  const k = clamp01(s.t) * (s.ages.length - 1);
  p.noFill();
  p.stroke(COL.a);
  p.strokeWeight(4);
  p.beginShape();
  s.oneIn.forEach((r, i) => i <= k && p.vertex(X(i), Y(r)));
  const f = Math.floor(k);
  if (f < s.ages.length - 1) p.vertex(X(f) + (X(f + 1) - X(f)) * (k - f), Y(s.oneIn[f]) + (Y(s.oneIn[f + 1]) - Y(s.oneIn[f])) * (k - f));
  p.endShape();
  s.ages.forEach((a, i) => {
    txt(p, String(a), X(i), y0 + 22, { size: 16, col: i === s.cur ? COL.ink : COL.text });
    if (i > k) return;
    const on = i === s.cur;
    p.stroke('#FFFFFF');
    p.strokeWeight(2);
    p.fill(on ? COL.ink : COL.a);
    p.circle(X(i), Y(s.oneIn[i]), on ? 20 : 13);
    if (on && s.t >= 1) halo(p, `1/${s.oneIn[i]}`, X(i) - (i > 3 ? 46 : i === 3 ? 30 : 0), Y(s.oneIn[i]) - (i > 3 ? 8 : 24), { size: 19, col: COL.ink });
  });
  caption(p, !s.started ? 'Tuổi của mẹ và tỉ lệ sinh con mắc hội chứng Down' : 'Tỉ lệ tăng nhanh khi mẹ trên 35 tuổi', 32);
  if (s.done) formulaLine(p, s.result, 458);
}
