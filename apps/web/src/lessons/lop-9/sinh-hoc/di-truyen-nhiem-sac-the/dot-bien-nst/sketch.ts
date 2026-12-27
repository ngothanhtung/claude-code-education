import type p5 from 'p5';
import { CHR, karyotype } from '@/lib/draw/bio';
import { COL } from '@/lib/draw/colors';
import { arrow, caption, clamp01, ease, formulaLine, lerp } from '@/lib/draw/geometry';
import { txt } from '@/lib/draw/primary';
import { drawPaper } from '@/lib/draw/scene';

export interface NumberScene {
  /** số chiếc của từng nhóm tương đồng */
  counts: readonly number[];
  hi?: number;
  human: boolean;
  t: number;
  started: boolean;
  done: boolean;
  result: string;
}

export function drawNumber(p: p5, s: NumberScene) {
  drawPaper(p);
  karyotype(p, {
    groups: s.counts.map((n) => Array.from({ length: n }, (_, j) => (j % 2 ? CHR.bo : CHR.me))),
    k: s.done ? 1 : clamp01(s.t), hi: s.hi, xy: s.human,
  });
  caption(p, !s.started ? 'Bộ nhiễm sắc thể trong một tế bào của thể đột biến' : s.done ? 'So số chiếc của mỗi nhóm với hai chiếc ở thể lưỡng bội' : 'Xếp các NST giống nhau thành nhóm');
  if (s.done) formulaLine(p, s.result, 458);
}

const SEG = ['#F4A9A6', '#F2C879', '#F7E08A', '#BFE0A8', '#9FD9CF', '#A9C6F0', '#CFC6F2', '#EBB8DA'];
const FOREIGN = '#C9CED9';
export interface StructScene {
  before: string;
  after: string;
  /** các đoạn (chữ cái) có liên quan */
  marked: string;
  t: number;
  started: boolean;
  done: boolean;
  result: string;
}

/** Vị trí trái của từng đoạn; tâm động nằm sau đoạn C */
function layout(seq: string, w: number) {
  const width = seq.length * w + 22;
  let x = 400 - width / 2;
  const cen = seq.indexOf('C') + 1;
  return { x: [...seq].map((_, i) => { if (i === cen) x += 22; const at = x; x += w; return at; }), cx: 400 - width / 2 + cen * w + 11 };
}

export function drawStruct(p: p5, s: StructScene) {
  drawPaper(p);
  const w = 62;
  const draw = (seq: string, y: number, k: number, hot: boolean) => {
    const L = layout(seq, w);
    const L0 = layout(s.before, w);
    [...seq].forEach((c, i) => {
      const known = 'ABCDEFGH'.indexOf(c);
      // mỗi đoạn bay từ vị trí cũ xuống vị trí mới
      const x = lerp(known >= 0 ? L0.x[known] : 780, L.x[i], k);
      const yy = lerp(130, y, k);
      p.stroke(COL.text);
      p.strokeWeight(hot && s.marked.includes(c) ? 4 : 1.8);
      p.fill(known >= 0 ? SEG[known] : FOREIGN);
      p.rect(x + 1, yy - 27, w - 2, 54, 10);
      txt(p, c, x + w / 2, yy, { size: 23 });
    });
    if (k >= 1) {
      p.noStroke();
      p.fill(COL.text);
      p.circle(L.cx, y, 18);
    }
  };
  txt(p, 'Trước đột biến', 400, 80, { size: 16, col: COL.bText });
  draw(s.before, 130, 1, s.t > 0);
  const u = ease(clamp01(s.t));
  arrow(p, 400, 184, 400, 250, COL.ink, { weight: 4, head: 14, k: s.started ? u : 0 });
  if (s.started) {
    draw(s.after, 320, u, s.t >= 1);
    txt(p, 'Sau đột biến', 400, 376, { size: 16, col: COL.aText });
  }
  txt(p, 'chấm đen: tâm động', 690, 416, { size: 13, col: COL.muted });
  caption(p, !s.started ? 'Mỗi chữ cái là một đoạn của nhiễm sắc thể' : s.t < 1 ? 'Theo dõi từng đoạn của nhiễm sắc thể' : 'So sánh thứ tự và số lượng các đoạn', 32);
  if (s.done) formulaLine(p, s.result, 456);
}
