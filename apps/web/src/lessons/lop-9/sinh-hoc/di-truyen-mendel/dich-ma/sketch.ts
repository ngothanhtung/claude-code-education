import type p5 from 'p5';
import { BASE_COL, strand } from '@/lib/draw/bio';
import { COL } from '@/lib/draw/colors';
import { arrow, caption, clamp01, ease, formulaLine, lerp } from '@/lib/draw/geometry';
import { txt } from '@/lib/draw/primary';
import { drawPaper, spanArrow } from '@/lib/draw/scene';
import { STOP, aminoOf, transcribe } from '@/lib/genetics';

const AA_COL = ['#E8A23A', '#7FB069', '#5B8DEF', '#D977A8', '#8E6BBF', '#3FA7A0', '#D9693F'];
const bead = (p: p5, x: number, y: number, name: string, i: number, r = 27) => {
  p.stroke('#FFFFFF');
  p.strokeWeight(2);
  p.fill(AA_COL[i % AA_COL.length]);
  p.circle(x, y, r * 2);
  txt(p, name, x, y, { size: r * 0.62, col: '#1D2540' });
};

export interface TranslationScene {
  mrna: string;
  codons: readonly string[];
  chain: readonly string[];
  /** số bộ ba đã đọc */
  t: number;
  started: boolean;
  done: boolean;
}

export function drawTranslation(p: p5, s: TranslationScene) {
  drawPaper(p);
  const n = s.mrna.length;
  const w = Math.min(38, 700 / n);
  const x0 = 400 - (w * n) / 2;
  const cx = (i: number) => x0 + (i * 3 + 1.5) * w;
  const y = 356;
  const i = Math.min(s.codons.length - 1, Math.floor(s.t));
  const u = s.done ? 1 : s.t - i;
  // ribosome bao quanh bộ ba đang đọc, trượt sang bộ ba kế tiếp ở cuối mỗi nhịp
  const slide = i > 0 ? ease(clamp01(u / 0.3)) : 1;
  const rx = lerp(cx(Math.max(0, i - 1)), cx(i), slide);
  if (s.started && !s.done) {
    p.stroke('#B08B4F');
    p.strokeWeight(2);
    p.fill(243, 214, 163, 190);
    p.ellipse(rx, 268, 190, 150);
    p.ellipse(rx, 374, 170, 54);
  }
  strand(p, s.mrna, x0, y, { w, h: 38, down: false, col: COL.a });
  txt(p, '5′', x0 - 14, y, { size: 15, col: COL.aText });
  txt(p, '3′', x0 + n * w + 14, y, { size: 15, col: COL.aText });
  s.codons.forEach((c, j) => {
    const cur = j === i && s.started && !s.done;
    p.noFill();
    p.stroke(cur ? COL.ink : '#9AA7C4');
    p.strokeWeight(cur ? 3 : 1.5);
    p.line(cx(j) - w * 1.35, y + 10, cx(j) + w * 1.35, y + 10);
    if (j <= i && s.started) txt(p, aminoOf(c) === STOP ? 'kết thúc' : aminoOf(c), cx(j), y + 26, { size: 14, col: COL.ink });
  });
  // tRNA mang amino acid tới
  const k = ease(clamp01((u - 0.25) / 0.35));
  const isStop = s.codons[i] !== undefined && aminoOf(s.codons[i]) === STOP;
  if (s.started && !s.done && !isStop && k > 0) {
    const tx = lerp(cx(i) + 150, cx(i), k);
    const ty = lerp(60, 0, k);
    p.noFill();
    p.stroke('#4B5A7A');
    p.strokeWeight(5);
    p.line(tx, 272 - ty, tx, 232 - ty);
    p.line(tx - 16, 246 - ty, tx + 16, 246 - ty);
    strand(p, transcribe(s.codons[i].replace(/U/g, 'T')), tx - w * 1.5, 272 - ty, { w, h: 32, col: '#4B5A7A' });
  }
  // chuỗi polypeptide
  const beads = s.done ? s.chain.length : Math.min(s.chain.length, i + (k >= 1 ? 1 : 0));
  const bx = (j: number) => 400 + (j - (s.chain.length - 1) / 2) * 72;
  p.stroke(COL.text);
  p.strokeWeight(4);
  if (beads > 1) p.line(bx(0), 104, bx(beads - 1), 104);
  for (let j = 0; j < beads; j++) bead(p, bx(j), 104, s.chain[j], j);
  if (beads) txt(p, 'chuỗi polypeptide', 400, 150, { size: 14, col: COL.muted });
  caption(p, !s.started ? 'mRNA là khuôn để ribosome tổng hợp chuỗi polypeptide' : s.done ? 'Chuỗi polypeptide rời ribosome, gấp cuộn thành protein' : isStop ? 'Gặp mã kết thúc: dừng dịch mã' : `Đọc bộ ba ${s.codons[i]}, tRNA mang ${aminoOf(s.codons[i])} tới`);
  if (s.done) formulaLine(p, s.chain.join('–'), 452);
}

export interface CodingScene {
  M: number;
  codons: number;
  /** 0..1 chia bộ ba, 1..2 bỏ mã kết thúc */
  t: number;
  started: boolean;
  done: boolean;
}

export function drawCoding(p: p5, s: CodingScene) {
  drawPaper(p);
  const k = clamp01(s.t);
  spanArrow(p, 60, 740, 104, `${s.M} nucleotide`);
  const box = (x: number, name: string, sub: string, col: string) => {
    p.stroke(col);
    p.strokeWeight(2.5);
    p.fill('#FFFFFF');
    p.rect(x - 33, 150, 66, 44, 6);
    txt(p, name, x, 172, { size: 17, col });
    if (k >= 1) txt(p, sub, x, 210, { size: 14, col: COL.muted });
  };
  p.stroke(COL.a);
  p.strokeWeight(6);
  p.line(60, 172, 740, 172);
  const xs = [96, 172, 248, 324, 400, 476, 552, 628, 704];
  xs.forEach((x, i) => {
    if (i / xs.length > k && s.started) return;
    if (i === 4) return txt(p, '…', x, 160, { size: 34 });
    box(x, i === 0 ? 'AUG' : i === 8 ? 'KT' : '…', i === 0 ? 'mở đầu' : i === 8 ? 'kết thúc' : `bộ ba`, i === 8 ? COL.a : i === 0 ? COL.b : COL.ink);
  });
  if (s.t >= 1) {
    const u = ease(clamp01(s.t - 1));
    xs.forEach((x, i) => {
      if (i === 8) {
        txt(p, 'không có', x, 309, { size: 13, col: COL.aText });
        txt(p, 'amino acid', x, 327, { size: 13, col: COL.aText });
        return;
      }
      arrow(p, x, 224, x, 224 + 60 * u, '#9AA7C4', { weight: 2, head: 8 });
      if (i === 4) txt(p, '…', x, 306, { size: 34 });
      else if (u > 0.6) bead(p, x, 318, i === 0 ? 'Met' : 'aa', i, 23);
    });
    p.stroke(BASE_COL.G);
  }
  caption(p, !s.started ? 'Ribosome đọc mRNA theo từng bộ ba' : s.t < 1 ? 'Chia mRNA thành các bộ ba nối tiếp nhau' : 'Mỗi bộ ba ứng với một amino acid, trừ mã kết thúc');
  if (s.done) formulaLine(p, `${s.M}/3 − 1 = ${s.codons - 1} amino acid`, 420);
}
