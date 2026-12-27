import type p5 from 'p5';
import { strand } from '@/lib/draw/bio';
import { COL } from '@/lib/draw/colors';
import { arrow, caption, clamp01, ease, formulaLine, lerp } from '@/lib/draw/geometry';
import { txt } from '@/lib/draw/primary';
import { drawPaper } from '@/lib/draw/scene';

export interface ReplicationScene {
  /** số lần tái bản */
  k: number;
  t: number;
  started: boolean;
  done: boolean;
  result: string;
}

/** Cây tái bản: mỗi phân tử là hai mạch; mạch cũ màu mực tím, mạch mới màu xanh */
export function drawReplication(p: p5, s: ReplicationScene) {
  drawPaper(p);
  const gap = 300 / s.k;
  const len = Math.min(52, gap * 0.62);
  const top = 86;
  const X = (g: number, i: number) => 430 + (i - (2 ** g - 1) / 2) * (g === 0 ? 0 : 670 / 2 ** g);
  const mol = (x: number, y: number, cols: readonly [string, string], a: number) => {
    const w = Math.max(3, Math.min(7, 400 / 2 ** s.k / 8));
    cols.forEach((c, j) => {
      p.noFill();
      p.stroke(c);
      p.strokeWeight(w);
      p.beginShape();
      for (let u = 0; u <= a + 0.001; u += 0.05) p.vertex(x + (j ? 1 : -1) * w * 1.35 * Math.cos(u * Math.PI * 2), y + u * len);
      p.endShape();
    });
  };
  for (let g = 0; g <= s.k; g++) {
    const u = g === 0 ? 1 : ease(clamp01(s.t - g + 1));
    if (u <= 0) break;
    const y = top + g * gap;
    for (let i = 0; i < 2 ** g; i++) {
      const px = X(Math.max(0, g - 1), i >> 1);
      if (g > 0) arrow(p, px, y - gap + len + 8, lerp(px, X(g, i), u), lerp(y - gap + len + 8, y - 8, u), '#B9C4DA', { weight: 2, head: 7, k: u });
      // hai mạch của phân tử ban đầu luôn nằm ở phân tử đầu và phân tử cuối
      const old = i === 0 || i === 2 ** g - 1;
      const cols: [string, string] = g === 0 ? [COL.ink, COL.ink] : old ? (i === 0 ? [COL.ink, COL.b] : [COL.b, COL.ink]) : [COL.b, COL.b];
      if (u > 0.5) mol(X(g, i), y, cols, (u - 0.5) * 2);
    }
    if (u >= 1) txt(p, g === 0 ? 'ban đầu' : `lần ${g}: ${2 ** g}`, 12, y + len / 2, { size: 14, col: COL.muted, align: 'left' });
  }
  txt(p, 'mạch cũ', 700, 66, { size: 14, col: COL.ink });
  txt(p, 'mạch mới', 700, 86, { size: 14, col: COL.bText });
  caption(p, !s.started ? 'Phân tử DNA mẹ có hai mạch' : s.done ? 'Mỗi DNA con giữ lại một mạch của DNA mẹ' : 'Hai mạch tách nhau, mỗi mạch làm khuôn tổng hợp mạch mới', 30);
  if (s.done) formulaLine(p, s.result, 474);
}

export interface TranscriptionScene {
  template: string;
  mrna: string;
  coding: string;
  /** số nucleotide đã phiên mã */
  t: number;
  started: boolean;
  done: boolean;
}

export function drawTranscription(p: p5, s: TranscriptionScene) {
  drawPaper(p);
  const n = s.template.length;
  const w = Math.min(52, 600 / n);
  const x0 = 400 - (w * n) / 2;
  const pos = s.done ? n : s.t;
  // enzyme mở xoắn và trượt theo mạch khuôn
  if (s.started && !s.done) {
    p.noStroke();
    p.fill(232, 162, 58, 70);
    p.ellipse(x0 + pos * w, 262, 190, 280);
    txt(p, 'enzyme', x0 + pos * w, 410, { size: 15, col: COL.restText });
  }
  const lift = 34 * ease(clamp01(s.t));
  strand(p, s.coding, x0, 124 - lift * 0.6, { w, h: 48, col: '#9AA7C4' });
  strand(p, s.template, x0, 330, { w, h: 52, down: false });
  strand(p, s.mrna, x0, 330 - 110, { w, h: 52, col: COL.a, shown: pos });
  const ends = (y: number, a: string, b: string, name: string, col: string) => {
    txt(p, a, x0 - 14, y, { size: 16, col });
    txt(p, b, x0 + n * w + 14, y, { size: 16, col });
    txt(p, name, 14, y, { size: 13, col, align: 'left' });
  };
  ends(124 - lift * 0.6, '5′', '3′', 'mạch bổ sung', COL.muted);
  if (s.t > 0.3) ends(220, '5′', s.done ? '3′' : '', 'mRNA', COL.aText);
  ends(330, '3′', '5′', 'mạch khuôn', COL.ink);
  caption(p, !s.started ? 'Gene có một mạch làm khuôn để tổng hợp mRNA' : s.done ? 'mRNA tách khỏi mạch khuôn, DNA đóng xoắn trở lại' : 'mRNA dài thêm theo nguyên tắc bổ sung: A–U, T–A, G–C, C–G');
  if (s.done) formulaLine(p, `mRNA: 5′–${[...s.mrna].join('–')}–3′`, 448);
}
