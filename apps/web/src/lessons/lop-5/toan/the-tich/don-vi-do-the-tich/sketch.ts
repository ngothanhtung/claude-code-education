import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, poly, type Pt } from '@/lib/draw/geometry';
import { drawPaper, labelBox } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';

/** Phối cảnh xiên: chiều sâu đi chéo lên bên phải */
const DX = 0.433;
const DY = -0.25;
type Palette = { front: string; top: string; side: string; edge: string };
const GREEN: Palette = { front: '#9FD9CF', top: '#CDEFEA', side: '#7CC4B8', edge: COL.bText };
const RED: Palette = { front: '#F4A9A6', top: '#F9D3D1', side: '#E98682', edge: COL.aText };

/** Hộp w × d × h (đơn vị là ô) có góc trái, trước, dưới tại (x, y); kẻ ô 1 đơn vị trên ba mặt nhìn thấy */
function box(p: p5, x: number, y: number, sc: number, w: number, d: number, h: number, c: Palette, grid = true) {
  const P = (i: number, j: number, k: number): Pt => [x + (i + j * DX) * sc, y + (j * DY - k) * sc];
  poly(p, [P(0, 0, 0), P(w, 0, 0), P(w, 0, h), P(0, 0, h)], c.front, c.edge, 1.5);
  poly(p, [P(0, 0, h), P(w, 0, h), P(w, d, h), P(0, d, h)], c.top, c.edge, 1.5);
  poly(p, [P(w, 0, 0), P(w, d, 0), P(w, d, h), P(w, 0, h)], c.side, c.edge, 1.5);
  if (!grid) return;
  p.stroke(c.edge);
  p.strokeWeight(0.6);
  const seg = (a: Pt, b: Pt) => p.line(a[0], a[1], b[0], b[1]);
  for (let i = 1; i < w; i++) {
    seg(P(i, 0, 0), P(i, 0, h));
    seg(P(i, 0, h), P(i, d, h));
  }
  for (let j = 1; j < d; j++) {
    seg(P(0, j, h), P(w, j, h));
    seg(P(w, j, 0), P(w, j, h));
  }
  for (let k = 1; k < h; k++) {
    seg(P(0, 0, k), P(w, 0, k));
    seg(P(w, 0, k), P(w, d, k));
  }
}

export interface StairScene {
  /** số bậc và chiều sâu của hình bậc thang */
  n: number;
  d: number;
  /** số hình lập phương đã đếm */
  t: number;
  total: number;
  done: boolean;
}

/** Hình bậc thang: cột i (từ trái) cao n − i ô */
export function drawStairs(p: p5, s: StairScene) {
  drawPaper(p);
  const { n, d } = s;
  const sc = Math.min(62, 520 / (n + d * DX), 270 / (n - d * DY));
  const w = (n + d * DX) * sc;
  const hh = (n - d * DY) * sc;
  const x = 400 - w / 2;
  const y = 226 + hh / 2;
  const counted = Math.floor(s.t + 1e-9);

  // thứ tự đếm: từng lớp từ dưới lên, trong lớp hàng sau trước
  const order: [number, number, number][] = [];
  for (let k = 0; k < n; k++) for (let j = d - 1; j >= 0; j--) for (let i = 0; i < n - k; i++) order.push([i, j, k]);
  const index = new Map(order.map((c, m) => [c.join(), m]));
  const cells = [...order].sort((u, v) => v[1] - u[1] || u[2] - v[2] || u[0] - v[0]);
  for (const [i, j, k] of cells) {
    const m = index.get([i, j, k].join())!;
    const pal = s.done || m < counted ? (s.done ? GREEN : RED) : { front: '#F7F9FD', top: '#FFFFFF', side: '#EEF1F7', edge: '#8A94AD' };
    box(p, x + (i + j * DX) * sc, y + (j * DY - k) * sc, sc, 1, 1, 1, pal, false);
  }
  labelBox(p, x + sc / 2, y + 22, '1 cm', COL.ink, 14);
  const layer = order[Math.min(counted, order.length - 1)][2];
  caption(p, s.t === 0 ? 'Mỗi hình lập phương nhỏ có cạnh 1 cm, thể tích 1 cm³' : s.done ? `Hình gồm ${s.total} hình lập phương 1 cm³` : `Đếm lớp thứ ${layer + 1} (từ dưới lên): ${(n - layer) * d} hình`);
  txt(p, s.done ? `V = ${s.total} cm³` : `Đã đếm ${counted} hình`, 400, 440, { size: 26 });
}

export interface BigCubeScene {
  big: string;
  small: string;
  edgeBig: string;
  edgeSmall: string;
  /** 0..1 xếp một hàng, 1..2 xếp một lớp, 2..3 xếp mười lớp */
  t: number;
  done: boolean;
}

export function drawBigCube(p: p5, s: BigCubeScene) {
  drawPaper(p);
  const sc = 23;
  const w = 10 * (1 + DX) * sc;
  const x = 300 - w / 2;
  const y = 396;
  const count = (k: number) => Math.min(10, Math.floor(k * 10 + 1e-9));
  let size: [number, number, number] | null = null;
  if (s.t > 0) {
    if (s.t < 1) size = [count(s.t), 1, 1];
    else if (s.t < 2) size = [10, Math.max(1, count(s.t - 1)), 1];
    else size = [10, 10, Math.max(1, count(s.t - 2))];
  }
  // khung hình lập phương lớn
  const P = (i: number, j: number, k: number): Pt => [x + (i + j * DX) * sc, y + (j * DY - k) * sc];
  const line = (a: Pt, b: Pt) => p.line(a[0], a[1], b[0], b[1]);
  const ctx = p.drawingContext as CanvasRenderingContext2D;
  p.stroke('#B3BED3');
  p.strokeWeight(1.5);
  ctx.setLineDash([5, 5]);
  line(P(0, 10, 0), P(0, 0, 0));
  line(P(0, 10, 0), P(10, 10, 0));
  line(P(0, 10, 0), P(0, 10, 10));
  ctx.setLineDash([]);
  if (size && size[0] > 0) box(p, x, y, sc, ...size, s.done ? GREEN : RED);
  p.stroke(COL.ink);
  p.strokeWeight(2.2);
  for (const [a, b] of [
    [P(0, 0, 0), P(10, 0, 0)], [P(10, 0, 0), P(10, 0, 10)], [P(10, 0, 10), P(0, 0, 10)], [P(0, 0, 10), P(0, 0, 0)],
    [P(0, 0, 10), P(0, 10, 10)], [P(10, 0, 10), P(10, 10, 10)], [P(10, 0, 0), P(10, 10, 0)], [P(0, 10, 10), P(10, 10, 10)], [P(10, 10, 10), P(10, 10, 0)],
  ] as [Pt, Pt][]) line(a, b);
  labelBox(p, x + 5 * sc, y + 22, `${s.edgeBig} = 10 ${s.edgeSmall}`, COL.ink, 15);

  const rows: [string, string, boolean][] = [
    ['Một hàng', '10 hình', s.t >= 1],
    ['Một lớp', '10 × 10 = 100 hình', s.t >= 2],
    ['Mười lớp', '100 × 10 = 1 000 hình', s.done],
  ];
  rows.forEach(([name, value, on], i) => {
    const yy = 130 + i * 74;
    txt(p, name, 520, yy, { size: 17, col: COL.muted, align: 'left' });
    txt(p, on ? value : '?', 520, yy + 28, { size: 22, col: on ? COL.bText : COL.muted, align: 'left' });
  });
  caption(p, s.t === 0 ? `Xếp các hình lập phương ${s.small} vào hình lập phương ${s.big}` : s.done ? `1 ${s.big} = 1 000 ${s.small}` : s.t < 1 ? `Xếp một hàng dài ${s.edgeBig}` : s.t < 2 ? 'Xếp đủ 10 hàng thành một lớp' : 'Xếp đủ 10 lớp');
  if (s.done) txt(p, `1 ${s.big} = 1 000 ${s.small}`, 400, 456, { size: 26 });
}
