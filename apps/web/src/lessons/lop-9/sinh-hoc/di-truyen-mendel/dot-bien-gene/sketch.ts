import type p5 from 'p5';
import { BASE_COL, strand } from '@/lib/draw/bio';
import { COL } from '@/lib/draw/colors';
import { arrow, caption, clamp01, formulaLine } from '@/lib/draw/geometry';
import { txt } from '@/lib/draw/primary';
import { drawPaper } from '@/lib/draw/scene';
import { STOP, aminoOf, codonsOf } from '@/lib/genetics';

export interface MutationScene {
  before: string;
  after: string;
  mrna: string;
  mrna2: string;
  /** vị trí (từ 0) bị đột biến và kiểu */
  at: number;
  kind: 'thay-the' | 'mat' | 'them';
  /** 0..1 đột biến trên DNA, 1..2 phiên mã, 2..3 dịch mã */
  t: number;
  started: boolean;
  done: boolean;
  result: string;
}

export function drawMutation(p: p5, s: MutationScene) {
  drawPaper(p);
  const w = 38;
  const x0 = 128;
  const row = (y: number, dna: string, rna: string, name: string, marks: number[], live: boolean) => {
    txt(p, name, 14, y - 8, { size: 15, col: live ? COL.aText : COL.bText, align: 'left' });
    txt(p, 'mạch khuôn', 14, y + 14, { size: 13, col: COL.muted, align: 'left' });
    strand(p, dna, x0, y, { w, h: 34, marks });
    const kr = live ? clamp01(s.t - 1) : 1;
    if (kr > 0) {
      txt(p, 'mRNA', 14, y + 70, { size: 13, col: COL.muted, align: 'left' });
      strand(p, rna, x0, y + 84, { w, h: 32, down: false, col: COL.a, shown: kr * rna.length });
    }
    const kt = live ? clamp01(s.t - 2) : 1;
    if (kt > 0) txt(p, 'amino acid', 14, y + 110, { size: 13, col: COL.muted, align: 'left' });
    let stopped = false;
    const ref = codonsOf(s.mrna);
    codonsOf(rna).forEach((c, i, all) => {
      if (stopped || i >= kt * all.length) return;
      const aa = aminoOf(c);
      const diff = live && aa !== aminoOf(ref[i] ?? 'UAA');
      p.stroke(diff ? COL.a : '#9AA7C4');
      p.strokeWeight(diff ? 3 : 1.5);
      p.fill(diff ? '#FDE3E1' : aa === STOP ? '#EEF1F7' : '#EFFAF7');
      p.rect(x0 + i * 3 * w + 6, y + 96, 3 * w - 12, 28, 14);
      txt(p, aa === STOP ? 'kết thúc' : aa, x0 + (i * 3 + 1.5) * w, y + 110, { size: 16, col: diff ? COL.aText : COL.text });
      stopped = aa === STOP;
    });
  };
  row(76, s.before, s.mrna, 'Gene ban đầu', [s.at], false);
  // mũi tên chỉ vị trí đột biến
  const mx = x0 + (s.at + 0.5) * w;
  if (s.started) {
    arrow(p, mx, 212, mx, 244, COL.a, { weight: 4, head: 13, k: clamp01(s.t * 2) });
    txt(p, s.kind === 'mat' ? `mất cặp ở vị trí ${s.at + 1}` : s.kind === 'them' ? `thêm ${s.after[s.at]} ở vị trí ${s.at + 1}` : `thay ${s.before[s.at]} bằng ${s.after[s.at]}`, mx > 560 ? mx - 16 : mx + 16, 228, { size: 15, col: COL.aText, align: mx > 560 ? 'right' : 'left' });
  }
  if (s.t > 0.5) row(272, s.after, s.mrna2, 'Gene đột biến', s.kind === 'mat' ? [] : [s.at], true);
  if (s.t > 0.5 && s.kind === 'mat') {
    p.stroke(BASE_COL.T);
    p.strokeWeight(4);
    p.line(x0 + s.at * w, 262, x0 + s.at * w, 312);
  }
  caption(p, !s.started ? 'Một cặp nucleotide thay đổi thì protein có đổi không?' : s.t < 1 ? 'Đột biến xảy ra trên phân tử DNA' : s.t < 2 ? 'mRNA phiên mã từ gene đột biến cũng thay đổi' : 'So sánh chuỗi amino acid trước và sau đột biến', 32);
  if (s.done) formulaLine(p, s.result, 452);
}
