import type p5 from 'p5';
import { gridSpots, shareBar } from '@/lib/draw/bio';
import { COL } from '@/lib/draw/colors';
import { rand } from '@/lib/draw/fx';
import { arrow, caption, clamp01, ease, formulaLine, lerp } from '@/lib/draw/geometry';
import { txt } from '@/lib/draw/primary';
import { drawPaper } from '@/lib/draw/scene';

/** Màu cánh bướm theo kiểu gene: AA, Aa, aa */
export const WING = ['#E0443F', '#F2A09D', '#FFFFFF'] as const;

function butterfly(p: p5, x: number, y: number, s: number, g: number) {
  p.stroke('#4A3340');
  p.strokeWeight(Math.max(1, s * 0.05));
  p.fill(WING[g]);
  for (const d of [-1, 1]) {
    p.ellipse(x + d * s * 0.27, y - s * 0.12, s * 0.48, s * 0.5);
    p.ellipse(x + d * s * 0.2, y + s * 0.22, s * 0.32, s * 0.34);
  }
  p.strokeWeight(Math.max(2, s * 0.1));
  p.line(x, y - s * 0.26, x, y + s * 0.3);
}

export interface PoolScene {
  form: 'di-nhap' | 'ngau-nhien' | 'chon-loc';
  before: readonly number[];
  after: readonly number[];
  /** tần số allele A trước và sau */
  p0: number;
  p1: number;
  t: number;
  started: boolean;
  done: boolean;
  result: string;
  fmt: (x: number) => string;
}

export function drawPool(p: p5, s: PoolScene) {
  drawPaper(p);
  const u = ease(clamp01(s.t));
  const field = (x: number, counts: readonly number[], name: string, a: number, seed: number) => {
    p.stroke('#8FB878');
    p.strokeWeight(2);
    p.fill('#EAF5DF');
    p.rect(x, 88, 320, 232, 12);
    txt(p, name, x + 160, 72, { size: 16, col: COL.ink });
    const list = counts.flatMap((n, g) => Array.from({ length: n }, () => g));
    const mixed = list.map((g, i) => ({ g, r: rand(i, seed) })).sort((q, r) => q.r - r.r);
    const { at, s: sz } = gridSpots(Math.max(20, list.length), x + 10, 96, 300, 216);
    mixed.forEach(({ g }, i) => i < a * mixed.length && butterfly(p, at[i][0], at[i][1], Math.min(34, sz * 0.82), g));
  };
  field(30, s.before, 'Trước', 1, 3);
  const nBefore = s.before.reduce((a, b) => a + b, 0);
  const nAfter = s.after.reduce((a, b) => a + b, 0);
  arrow(p, 362, 204, 438, 204, COL.ink, { weight: 5, head: 17, k: s.started ? u : 0 });
  if (s.started) field(450, s.after, 'Sau', u, 3);
  txt(p, `${nBefore} con`, 190, 336, { size: 15, col: COL.muted });
  if (s.t >= 1) txt(p, `${nAfter} con`, 610, 336, { size: 15, col: COL.muted });
  const bar = (x: number, f: number, k: number, on: boolean) =>
    shareBar(p, x, 352, 320, 26, [{ v: f, col: COL.a, label: on ? `A: ${s.fmt(f)}` : 'A' }, { v: 1 - f, col: '#9AA7C4', label: on ? `a: ${s.fmt(1 - f)}` : 'a' }], k);
  bar(30, s.p0, 1, s.done);
  if (s.t >= 1) bar(450, lerp(s.p0, s.p1, ease(clamp01(s.t - 1))), 1, s.done);
  ['AA', 'Aa', 'aa'].forEach((g, i) => {
    butterfly(p, 290 + i * 84, 420, 26, i);
    txt(p, g, 312 + i * 84, 420, { size: 15, align: 'left' });
  });
  const mid = { 'di-nhap': 'Bướm từ quần thể khác bay đến và sinh sản', 'ngau-nhien': 'Một trận bão làm chết phần lớn bướm, không phụ thuộc màu cánh', 'chon-loc': 'Bướm cánh trắng (aa) bị chim ăn hết trước khi sinh sản' }[s.form];
  caption(p, !s.started ? 'Quần thể bướm ban đầu' : s.t < 1 ? mid : 'So sánh tần số allele trước và sau', 34);
  if (s.done) formulaLine(p, s.result, 464);
}
