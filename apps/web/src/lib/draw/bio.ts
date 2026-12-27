import type p5 from 'p5';
import { COL } from './colors';
import { clamp01, ease, lerp, poly, type Pt } from './geometry';
import { rand } from './fx';
import { txt } from './primary';

/** Hình vẽ dùng chung cho Sinh học 9: nucleotide, mạch DNA/RNA, nhiễm sắc thể, tế bào, bảng Punnett, hoa, hạt đậu, người */

export const BASE_COL: Record<string, string> = { A: '#3E9B4F', T: '#D9534A', U: '#8E6BBF', G: '#C97F12', C: '#3D6FD8' };
/** Nhiễm sắc thể nguồn gốc từ mẹ (đỏ) và từ bố (xanh) */
export const CHR = { me: COL.a, bo: COL.b } as const;
const NIB = 7;

export interface StrandStyle {
  /** bề rộng mỗi nucleotide */
  w?: number;
  h?: number;
  /** true: base hướng xuống dưới khung đường–phosphate */
  down?: boolean;
  /** màu khung */
  col?: string;
  /** số nucleotide đã hiện (có thể lẻ: cái cuối đang bay vào) */
  shown?: number;
  /** các vị trí (từ 0) được khoanh nổi */
  marks?: readonly number[];
}

/** Một mạch nucleotide; x là mép trái, y là khung mạch */
export function strand(p: p5, seq: string, x: number, y: number, { w = 38, h = 40, down = true, col = COL.ink, shown = seq.length, marks = [] }: StrandStyle = {}) {
  const s = down ? 1 : -1;
  const full = Math.floor(shown);
  [...seq].forEach((b, i) => {
    if (i > full || (i === full && shown === full)) return;
    const u = i < full ? 1 : ease(shown - full);
    const yy = y - s * (1 - u) * 60;
    const [l, r, c] = [x + i * w + 2, x + (i + 1) * w - 2, x + (i + 0.5) * w];
    const convex = b === 'A' || b === 'G';
    const e = yy + s * h;
    // A, G có đầu nhọn; T, U, C có đầu lõm nên hai base bổ sung khớp vào nhau
    poly(p, convex ? [[l, yy], [r, yy], [r, e - s * NIB], [c, e], [l, e - s * NIB]] : [[l, yy], [r, yy], [r, e], [c, e - s * NIB], [l, e]], BASE_COL[b], marks.includes(i) ? COL.text : '#FFFFFF', marks.includes(i) ? 3.5 : 1.5);
    txt(p, b, c, yy + s * (h * 0.44), { size: Math.min(19, w * 0.6), col: '#FFFFFF' });
  });
  if (full > 0) {
    p.stroke(col);
    p.strokeWeight(7);
    p.line(x + 2, y, x + full * w - 2, y);
  }
}

/** Chuỗi xoắn kép nằm ngang, trang trí; mỗi vòng xoắn dài `turn` px */
export function helix(p: p5, x0: number, x1: number, y: number, amp: number, turn: number, shift = 0, cols: readonly [string, string] = [COL.ink, COL.b]) {
  const at = (x: number, f: number) => y + amp * Math.sin(((x - x0) / turn) * Math.PI * 2 + f + shift);
  p.strokeWeight(3);
  let i = 0;
  for (let x = x0 + turn / 20; x < x1; x += turn / 10, i++) {
    const [a, b] = [at(x, 0), at(x, Math.PI)];
    const m = (a + b) / 2;
    const [c1, c2] = [['A', 'T'], ['G', 'C'], ['T', 'A'], ['C', 'G']][Math.floor(rand(i, 3) * 4)];
    p.stroke(BASE_COL[c1]);
    p.line(x, a, x, m);
    p.stroke(BASE_COL[c2]);
    p.line(x, m, x, b);
  }
  p.noFill();
  p.strokeWeight(6);
  for (const [f, col] of [[0, cols[0]], [Math.PI, cols[1]]] as const) {
    p.stroke(col);
    p.beginShape();
    for (let x = x0; x <= x1; x += 4) p.vertex(x, at(x, f));
    p.endShape();
  }
}

// ------------------------------------------------------------ nhiễm sắc thể
export interface ChromStyle {
  /** đã nhân đôi: hai chromatid dính nhau ở tâm động */
  dup?: boolean;
  w?: number;
  /** vị trí tâm động từ trên xuống, 0..1 */
  arm?: number;
  /** hai đầu lệch ngang so với tâm động (khi bị kéo về cực) */
  bend?: number;
  /** màu đầu mút dưới của từng chromatid (đã trao đổi đoạn) */
  tips?: readonly (string | null)[];
}

function chromatid(p: p5, x: number, y: number, len: number, col: string, w: number, arm: number, bend: number, tip?: string | null) {
  const [t, b] = [y - len * arm, y + len * (1 - arm)];
  const curve = (c: string, from: number) => {
    p.noFill();
    p.stroke(c);
    p.strokeWeight(w);
    p.beginShape();
    for (let k = from; k <= 1.001; k += 0.05) {
      const yy = lerp(t, b, k);
      const d = Math.abs(yy - y) / (yy < y ? y - t : b - y || 1);
      p.vertex(x + bend * d * d, yy);
    }
    p.endShape();
  };
  p.strokeCap(p.ROUND);
  curve(col, 0);
  if (tip) curve(tip, 0.75);
}

/** Nhiễm sắc thể đứng, tâm động ở (x, y) */
export function chromosome(p: p5, x: number, y: number, len: number, col: string, { dup = false, w = 10, arm = 0.42, bend = 0, tips = [] }: ChromStyle = {}) {
  if (dup) {
    const d = w * 0.52;
    chromatid(p, x - d, y, len, col, w, arm, -w * 0.55, tips[0]);
    chromatid(p, x + d, y, len, col, w, arm, w * 0.55, tips[1]);
  } else chromatid(p, x, y, len, col, w, arm, bend, tips[0]);
  p.noStroke();
  p.fill(COL.text);
  p.circle(x, y, w * (dup ? 0.95 : 0.75));
}

/** Tế bào: màng, tế bào chất và (nếu có) màng nhân mờ dần theo `nucleus` */
export function cell(p: p5, x: number, y: number, rx: number, ry: number, nucleus = 0, nr = 0) {
  p.fill('#FFF6E3');
  p.stroke('#D2AE6D');
  p.strokeWeight(3);
  p.ellipse(x, y, rx * 2, ry * 2);
  if (nucleus > 0) {
    p.fill(228, 222, 247, 200 * nucleus);
    p.stroke(120, 104, 190, 255 * nucleus);
    p.strokeWeight(2);
    p.circle(x, y, nr * 2);
  }
}

export interface KaryotypeScene {
  /** các nhóm tương đồng: mỗi nhóm là màu của từng chiếc */
  groups: readonly (readonly string[])[];
  /** 0: nằm lẫn trong tế bào, 1: đã xếp thành nhóm */
  k: number;
  box?: readonly [number, number, number, number];
  /** nhóm cần làm nổi */
  hi?: number;
  /** cặp cuối là XY (chiếc thứ hai ngắn) */
  xy?: boolean;
}

/** Bộ nhiễm sắc thể: các chiếc bay từ tế bào về đúng nhóm tương đồng */
export function karyotype(p: p5, { groups, k, box = [50, 62, 700, 350], hi, xy = false }: KaryotypeScene) {
  const n = groups.length;
  const cols = n <= 4 ? n : n <= 8 ? 4 : n <= 12 ? 6 : n <= 24 ? 8 : 10;
  const rows = Math.ceil(n / cols);
  const [cw, ch] = [box[2] / cols, Math.min(150, box[3] / rows)];
  const y0 = box[1] + (box[3] - ch * rows) / 2;
  const most = Math.max(...groups.map((g) => g.length));
  const w = Math.min(11, (cw - 14) / (most * 1.9));
  if (k < 1) cell(p, 400, box[1] + box[3] / 2, 330 * (1 - k * 0.15), (box[3] / 2) * (1 - k * 0.1));
  groups.forEach((g, i) => {
    const cx = box[0] + cw * ((i % cols) + 0.5);
    const cy = y0 + ch * (Math.floor(i / cols) + 0.5);
    if (hi === i && k >= 1) {
      p.noStroke();
      p.fill(COL.mark);
      p.rect(cx - cw / 2 + 4, cy - ch / 2 + 2, cw - 8, ch - 4, 8);
    }
    const base = (ch - 30) * lerp(0.95, 0.42, n > 1 ? i / (n - 1) : 0);
    g.forEach((col, j) => {
      const len = base * (xy && i === n - 1 && j === 1 ? 0.45 : 1);
      const a = rand(i * 5 + j, 11) * Math.PI * 2;
      const r = Math.sqrt(rand(i * 5 + j, 23)) * 0.8;
      const u = ease(clamp01(k));
      chromosome(p, lerp(400 + 290 * r * Math.cos(a), cx + (j - (g.length - 1) / 2) * w * 1.9, u), lerp(box[1] + box[3] / 2 + (box[3] / 2) * 0.72 * r * Math.sin(a), cy - 6, u), len, col, { w });
    });
    if (k >= 1) txt(p, String(i + 1), cx, cy + ch / 2 - 10, { size: 13, col: COL.muted });
  });
}

// ------------------------------------------------------------ bảng Punnett
export interface PunnettScene {
  x: number;
  y: number;
  s: number;
  rows: readonly string[];
  cols: readonly string[];
  /** 0..1 hiện dần các ô */
  k: number;
  draw: (i: number, j: number, cx: number, cy: number) => void;
  bg?: (i: number, j: number) => string;
  size?: number;
}

export function punnett(p: p5, { x, y, s, rows, cols, k, draw, bg, size = 20 }: PunnettScene) {
  const total = rows.length * cols.length;
  rows.forEach((r, i) => {
    txt(p, r, x - 28, y + s * (i + 0.5), { size, col: COL.aText });
    cols.forEach((c, j) => {
      if (i === 0) txt(p, c, x + s * (j + 0.5), y - 18, { size, col: COL.bText });
      const on = k * total > i * cols.length + j;
      p.stroke('#9AA7C4');
      p.strokeWeight(1.5);
      p.fill(on ? (bg?.(i, j) ?? '#FFFFFF') : '#FFFFFF');
      p.rect(x + s * j, y + s * i, s, s);
      if (on) draw(i, j, x + s * (j + 0.5), y + s * (i + 0.5));
    });
  });
}

// ------------------------------------------------------------ sinh vật
/** Hoa đậu: tím hoặc trắng */
export function flower(p: p5, x: number, y: number, r: number, purple: boolean) {
  p.stroke(purple ? '#5B2A86' : '#8D97AE');
  p.strokeWeight(Math.max(1, r * 0.06));
  p.fill(purple ? '#9B5CC8' : '#FFFFFF');
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    p.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.85, r * 0.85);
  }
  p.noStroke();
  p.fill('#F2C230');
  p.circle(x, y, r * 0.5);
}

/** Hạt đậu: vàng hoặc xanh, trơn hoặc nhăn */
export function pea(p: p5, x: number, y: number, r: number, yellow: boolean, smooth = true) {
  p.stroke(yellow ? '#A97C00' : '#3B7A2A');
  p.strokeWeight(Math.max(1.2, r * 0.08));
  p.fill(yellow ? '#F5CB3C' : '#7DBE5A');
  if (smooth) {
    p.circle(x, y, r * 2);
    p.noStroke();
    p.fill(255, 255, 255, 130);
    p.ellipse(x - r * 0.35, y - r * 0.4, r * 0.55, r * 0.35);
    return;
  }
  p.beginShape();
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const q = r * (0.9 + 0.11 * Math.sin(a * 8));
    p.vertex(x + q * Math.cos(a), y + q * Math.sin(a));
  }
  p.endShape(p.CLOSE);
  p.noFill();
  p.arc(x - r * 0.2, y - r * 0.15, r * 0.9, r * 0.6, 0.4, 2.6);
  p.arc(x + r * 0.25, y + r * 0.3, r * 0.8, r * 0.5, 3.4, 5.8);
}

/** Kiểu hình của một tính trạng ở đậu Hà Lan */
export function drawTrait(p: p5, trait: 'hoa' | 'hat' | 'vo', dom: boolean, x: number, y: number, r: number) {
  if (trait === 'hoa') flower(p, x, y, r, dom);
  else pea(p, x, y, r * 0.85, trait === 'hat' ? dom : true, trait === 'vo' ? dom : true);
}

/** Người (nửa thân), nam vai vuông, nữ tóc dài */
export function person(p: p5, x: number, y: number, s: number, male: boolean, col: string) {
  p.noStroke();
  p.fill(col);
  if (!male) p.ellipse(x, y - s * 0.32, s * 0.68, s * 0.74);
  if (male) p.rect(x - s * 0.42, y + s * 0.08, s * 0.84, s * 0.46, s * 0.14, s * 0.14, 0, 0);
  else poly(p, [[x - s * 0.2, y + s * 0.06], [x + s * 0.2, y + s * 0.06], [x + s * 0.46, y + s * 0.54], [x - s * 0.46, y + s * 0.54]], col, null);
  p.noStroke();
  p.fill('#F6D3B3');
  p.circle(x, y - s * 0.3, s * 0.46);
  if (male) {
    p.fill('#3A2B22');
    p.arc(x, y - s * 0.34, s * 0.48, s * 0.42, Math.PI, 2 * Math.PI);
  }
}

/** Ruồi giấm nhìn từ trên: thân xám hoặc đen, cánh dài hoặc cụt */
export function fly(p: p5, x: number, y: number, s: number, grey: boolean, long: boolean) {
  p.stroke('#7C8AA5');
  p.strokeWeight(1.2);
  p.fill(214, 226, 242, 220);
  const L = long ? 1.25 : 0.5;
  for (const d of [-1, 1]) {
    p.push();
    p.translate(x + d * s * 0.12, y - s * 0.12);
    p.rotate(d * -0.42);
    p.ellipse(0, (s * L) / 2, s * 0.36, s * L);
    p.pop();
  }
  const c = grey ? '#B69B72' : '#2B2B33';
  p.stroke(grey ? '#6D5836' : '#0F0F14');
  p.fill(c);
  p.ellipse(x, y + s * 0.3, s * 0.36, s * 0.78);
  p.ellipse(x, y - s * 0.15, s * 0.38, s * 0.4);
  p.circle(x, y - s * 0.45, s * 0.32);
  p.noStroke();
  p.fill('#C2302B');
  p.circle(x - s * 0.12, y - s * 0.48, s * 0.14);
  p.circle(x + s * 0.12, y - s * 0.48, s * 0.14);
}

/** Thanh tỉ lệ nhiều phần nằm ngang, có nhãn dưới mỗi phần */
export function shareBar(p: p5, x: number, y: number, w: number, h: number, parts: readonly { v: number; col: string; label?: string }[], k = 1) {
  const sum = parts.reduce((a, b) => a + b.v, 0) || 1;
  p.noStroke();
  p.fill(COL.track);
  p.rect(x, y, w, h, 6);
  let cx = x;
  for (const q of parts) {
    const ww = (q.v / sum) * w * clamp01(k);
    p.fill(q.col);
    p.rect(cx, y, ww, h, 3);
    if (q.label && k >= 1 && q.v > 0) txt(p, q.label, cx + ww / 2, y + h + 14, { size: 15 });
    cx += ww;
  }
}

/** Lưới vị trí cho n cá thể trong khung */
export function gridSpots(n: number, x: number, y: number, w: number, h: number): { at: Pt[]; s: number } {
  const cols = Math.max(1, Math.ceil(Math.sqrt((n * w) / h)));
  const rows = Math.ceil(n / cols);
  const s = Math.min(w / cols, h / rows);
  const at = Array.from({ length: n }, (_, i): Pt => [x + (w - s * cols) / 2 + s * ((i % cols) + 0.5), y + s * (Math.floor(i / cols) + 0.5)]);
  return { at, s };
}
