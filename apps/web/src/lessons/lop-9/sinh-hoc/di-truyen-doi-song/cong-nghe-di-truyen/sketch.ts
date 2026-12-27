import type p5 from 'p5';
import { gridSpots } from '@/lib/draw/bio';
import { COL } from '@/lib/draw/colors';
import { arrow, caption, clamp01, ease, formulaLine, lerp } from '@/lib/draw/geometry';
import { txt } from '@/lib/draw/primary';
import { drawPaper } from '@/lib/draw/scene';

export interface TransferScene {
  /** 0..1 cắt, 1..2 nối, 2..3 đưa vào vi khuẩn, 3..4 nhân lên */
  t: number;
  started: boolean;
  done: boolean;
  result: string;
}

function plasmid(p: p5, x: number, y: number, r: number, open: number, gene: number) {
  p.noFill();
  p.strokeWeight(Math.max(3, r * 0.22));
  p.stroke(COL.b);
  const gap = 0.5 * open;
  p.arc(x, y, r * 2, r * 2, -Math.PI / 2 + gap, 1.5 * Math.PI - gap);
  if (gene > 0) {
    p.stroke(COL.a);
    p.arc(x, y, r * 2, r * 2, -Math.PI / 2 - 0.5 * gene, -Math.PI / 2 + 0.5 * gene);
  }
}

function bacterium(p: p5, x: number, y: number, w: number, carries = true) {
  p.fill('#E3F4EF');
  p.stroke('#5E9E90');
  p.strokeWeight(Math.max(1.5, w * 0.02));
  p.rect(x - w / 2, y - w * 0.27, w, w * 0.54, w * 0.27);
  p.noFill();
  p.stroke('#8D97AE');
  p.strokeWeight(Math.max(1, w * 0.02));
  p.bezier(x - w * 0.34, y - w * 0.05, x - w * 0.2, y - w * 0.3, x - w * 0.1, y + w * 0.3, x, y - w * 0.02);
  if (carries) plasmid(p, x + w * 0.22, y, w * 0.12, 1, 1);
}

export function drawTransfer(p: p5, s: TransferScene) {
  drawPaper(p);
  const cut = ease(clamp01(s.t));
  const join = ease(clamp01(s.t - 1));
  const into = ease(clamp01(s.t - 2));
  const grow = clamp01(s.t - 3);
  if (s.t < 3) {
    // gene người được cắt ra khỏi DNA
    p.strokeCap(p.SQUARE);
    p.strokeWeight(14);
    p.stroke('#9AA7C4');
    p.line(60, 120, 150 - 8 * cut, 120);
    p.line(250 + 8 * cut, 120, 340, 120);
    p.strokeCap(p.ROUND);
    txt(p, 'DNA của người', 200, 84, { size: 16, col: COL.muted });
    if (join < 1) {
      p.strokeCap(p.SQUARE);
      p.stroke(COL.a);
      p.strokeWeight(14);
      const gx = 200;
      const gy = lerp(120 + 26 * cut, 236, join);
      p.line(gx - lerp(50, 30, join), gy, gx + lerp(50, 30, join), gy);
      p.strokeCap(p.ROUND);
      if (join === 0) txt(p, 'gene insulin', 200, gy + 28, { size: 16, col: COL.aText });
    }
    bacterium(p, 600, 250, 300, false);
    plasmid(p, lerp(200, 666, into), lerp(306, 250, into), lerp(66, 36, into), cut, join);
    if (into === 0) txt(p, join > 0 ? 'DNA tái tổ hợp' : 'plasmid của vi khuẩn', 200, 400, { size: 16, col: COL.bText });
    if (join >= 1) arrow(p, 300, 306, 420, 278, COL.ink, { weight: 3.5, head: 13, k: into > 0 ? 1 : 0 });
    txt(p, 'vi khuẩn E. coli', 600, 360, { size: 16, col: COL.muted });
  } else {
    // một vi khuẩn phân đôi: 1, 2, 4… (vẽ tối đa 32)
    const n = 2 ** Math.min(5, Math.floor(grow * 5.999));
    const { at, s: sz } = gridSpots(n, 70, 70, 660, 300);
    at.forEach(([x, y]) => bacterium(p, x, y, Math.min(230, sz * 0.86)));
    if (s.done) txt(p, '… và tiếp tục nhân đôi, cùng tổng hợp insulin', 400, 398, { size: 16, col: COL.bText });
  }
  caption(p, !s.started ? 'Đưa gene quy định insulin của người vào vi khuẩn' : s.t < 1 ? 'Cắt gene cần chuyển và cắt mở plasmid bằng enzyme' : s.t < 2 ? 'Nối gene vào plasmid, tạo DNA tái tổ hợp' : s.t < 3 ? 'Đưa DNA tái tổ hợp vào vi khuẩn nhận' : 'Vi khuẩn phân đôi, mỗi vi khuẩn con đều mang gene được chuyển', 32);
  if (s.done) formulaLine(p, s.result, 452);
}

export interface GelScene {
  /** các mẫu: hiện trường rồi đến các nghi phạm; mỗi mẫu là danh sách vị trí băng 0..19 */
  lanes: readonly { name: string; bands: readonly number[]; shared: number }[];
  match: number;
  t: number;
  started: boolean;
  done: boolean;
  result: string;
}

export function drawGel(p: p5, s: GelScene) {
  drawPaper(p);
  const run = ease(clamp01(s.t));
  const cmp = clamp01(s.t - 1);
  p.stroke('#28355C');
  p.strokeWeight(3);
  p.fill('#1F2A4C');
  p.rect(70, 92, 660, 320, 10);
  const X = (i: number) => 160 + i * 160;
  const Y = (b: number) => 124 + run * (10 + b * 13.4);
  const ref = s.lanes[0].bands;
  // đường dóng từ mẫu hiện trường
  if (cmp > 0) {
    for (const b of ref) {
      p.stroke(255, 227, 110, 120);
      p.strokeWeight(1.5);
      p.line(X(0) + 44, Y(b), X(0) + 44 + cmp * (X(3) - X(0)), Y(b));
    }
  }
  s.lanes.forEach((l, i) => {
    p.noStroke();
    p.fill('#0F1732');
    p.rect(X(i) - 40, 108, 80, 10, 3);
    for (const b of l.bands) {
      const hit = cmp >= 1 && ref.includes(b);
      p.fill(hit ? '#FFE36E' : '#8FE3D3');
      p.rect(X(i) - 38, Y(b) - 3, 76, 6, 3);
    }
    txt(p, l.name, X(i), 76, { size: 16, col: s.done && i === s.match ? COL.aText : COL.text });
    if (s.done && i > 0) txt(p, `trùng ${l.shared}/${ref.length}`, X(i), 430, { size: 16, col: i === s.match ? COL.aText : COL.muted });
  });
  caption(p, !s.started ? 'Mẫu DNA được cắt thành nhiều đoạn dài ngắn khác nhau' : s.t < 1 ? 'Dòng điện kéo các đoạn DNA, đoạn ngắn chạy xa hơn' : 'So sánh các băng với mẫu ở hiện trường', 32);
  if (s.done) formulaLine(p, s.result, 468);
}
