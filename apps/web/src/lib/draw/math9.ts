import type p5 from 'p5';
import { COL } from './colors';
import { arrowHead, clamp01, type Pt } from './geometry';
import { labelBox } from './scene';
import { txt } from './primary';

/** Hình vẽ dùng chung cho Toán 9: mặt phẳng tọa độ, trục số, đường tròn, góc, bảng. Góc tính bằng độ, ngược chiều kim đồng hồ. */

const RAD = Math.PI / 180;

// ------------------------------------------------------------ mặt phẳng tọa độ
export interface View {
  /** khung vẽ: x, y, rộng, cao (px) */
  box: readonly [number, number, number, number];
  X: (x: number) => number;
  Y: (y: number) => number;
  /** khoảng hoành độ nhìn thấy */
  x0: number;
  x1: number;
}

interface PlaneOptions {
  box?: readonly [number, number, number, number];
  /** vị trí gốc tọa độ (px) */
  ox?: number;
  oy?: number;
  /** số px của một đơn vị trên Ox, Oy */
  ux?: number;
  uy?: number;
  /** ghi số cách mấy đơn vị */
  every?: number;
  everyY?: number;
}

export function plane(p: p5, { box = [60, 58, 680, 372], ox = 400, oy = 244, ux = 34, uy = ux, every = 2, everyY = every }: PlaneOptions = {}): View {
  const [bx, by, bw, bh] = box;
  const X = (x: number) => ox + x * ux;
  const Y = (y: number) => oy - y * uy;
  p.noStroke();
  p.fill(255);
  p.rect(bx, by, bw, bh);
  p.strokeWeight(1);
  p.stroke('#DCE4F2');
  const x0 = (bx - ox) / ux;
  const x1 = (bx + bw - ox) / ux;
  const y0 = (oy - by - bh) / uy;
  const y1 = (oy - by) / uy;
  const gx = Math.max(1, every / 2);
  const gy = Math.max(1, everyY / 2);
  for (let i = Math.ceil(x0 / gx) * gx; i <= x1; i += gx) p.line(X(i), by, X(i), by + bh);
  for (let j = Math.ceil(y0 / gy) * gy; j <= y1; j += gy) p.line(bx, Y(j), bx + bw, Y(j));
  p.stroke(COL.text);
  p.strokeWeight(2);
  p.line(bx, oy, bx + bw, oy);
  p.line(ox, by, ox, by + bh);
  arrowHead(p, bx + bw, oy, 0, COL.text, 11);
  arrowHead(p, ox, by, -Math.PI / 2, COL.text, 11);
  txt(p, 'x', bx + bw - 6, oy + 17, { size: 16 });
  txt(p, 'y', ox + 15, by + 8, { size: 16 });
  txt(p, 'O', ox - 12, oy + 14, { size: 14 });
  for (let i = Math.ceil(x0 / every) * every; i <= x1 - 0.8; i += every) if (i !== 0) txt(p, minus(i), X(i), oy + 14, { size: 13, col: COL.muted });
  for (let j = Math.ceil(y0 / everyY) * everyY; j <= y1 - 0.5; j += everyY) if (j !== 0) txt(p, minus(j), ox - 8, Y(j), { size: 13, col: COL.muted, align: 'right' });
  return { box, X, Y, x0, x1 };
}

const minus = (n: number) => String(n).replace('-', '−').replace('.', ',');

/** Vẽ trong khung, phần thừa bị cắt */
export function clipped(p: p5, [x, y, w, h]: View['box'], draw: () => void) {
  const ctx = p.drawingContext as CanvasRenderingContext2D;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  draw();
  ctx.restore();
}

/** Đồ thị y = f(x), vẽ dần từ trái sang phải theo k; ngắt nét ở chỗ không xác định */
export function graph(p: p5, v: View, f: (x: number) => number, col: string, k = 1, weight = 3.5) {
  if (k <= 0) return;
  const end = v.x0 + (v.x1 - v.x0) * clamp01(k);
  const [, by, , bh] = v.box;
  clipped(p, v.box, () => {
    p.noFill();
    p.stroke(col);
    p.strokeWeight(weight);
    let open = false;
    for (let i = 0; i <= 480; i++) {
      const x = v.x0 + ((end - v.x0) * i) / 480;
      const y = v.Y(f(x));
      const ok = Number.isFinite(y) && y > by - bh && y < by + 2 * bh;
      if (ok && !open) p.beginShape();
      if (ok) p.vertex(v.X(x), y);
      if (!ok && open) p.endShape();
      open = ok;
    }
    if (open) p.endShape();
  });
}

const inBox = (v: View, x: number, y: number) => v.X(x) >= v.box[0] && v.X(x) <= v.box[0] + v.box[2] && v.Y(y) >= v.box[1] && v.Y(y) <= v.box[1] + v.box[3];
export { inBox };

/** Đường gióng nét đứt từ điểm xuống hai trục */
export function guides(p: p5, v: View, x: number, y: number, col: string = COL.muted) {
  dashed(p, v.X(x), v.Y(y), v.X(x), v.Y(0), col);
  dashed(p, v.X(x), v.Y(y), v.X(0), v.Y(y), col);
}

// ------------------------------------------------------------ điểm, đoạn, góc
export function dashed(p: p5, x1: number, y1: number, x2: number, y2: number, col: string = COL.muted, weight = 1.5) {
  const ctx = p.drawingContext as CanvasRenderingContext2D;
  ctx.setLineDash([6, 5]);
  p.stroke(col);
  p.strokeWeight(weight);
  p.line(x1, y1, x2, y2);
  ctx.setLineDash([]);
}

/** Đoạn thẳng, vẽ dần theo k */
export function seg(p: p5, a: Pt, b: Pt, col: string, weight = 3, k = 1) {
  if (k <= 0) return;
  p.stroke(col);
  p.strokeWeight(weight);
  p.line(a[0], a[1], a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k);
}

/** Chữ có viền trắng, đọc được khi nằm đè lên đường vẽ */
export function halo(p: p5, s: string, x: number, y: number, o: Parameters<typeof txt>[4] = {}) {
  const ctx = p.drawingContext as CanvasRenderingContext2D;
  // gọi txt trước để đặt phông, cỡ chữ và căn lề, rồi viền trắng, rồi viết lại
  txt(p, s, x, y, o);
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#FFFFFF';
  ctx.strokeText(s, x, y);
  ctx.restore();
  txt(p, s, x, y, o);
}

/** Tên các đường ở góc trên bên trái mặt phẳng tọa độ; gọi sau khi vẽ xong các đường */
export const legend = (p: p5, names: readonly string[], cols: readonly string[]) =>
  names.forEach((s, i) => halo(p, s, 78, 79 + i * 28, { size: 17, col: cols[i], align: 'left' }));

/** Điểm có tên; (dx, dy) là chỗ đặt tên so với điểm */
export function dot(p: p5, [x, y]: Pt, name = '', dx = 0, dy = -18, col: string = COL.ink, size = 18) {
  p.stroke(255);
  p.strokeWeight(1.5);
  p.fill(col);
  p.circle(x, y, 12);
  if (name) halo(p, name, x + dx, y + dy, { size, col });
}

/** Nhãn số đo ở giữa đoạn, lệch (dx, dy) */
export const segLabel = (p: p5, a: Pt, b: Pt, label: string, col: string, dx = 0, dy = 0, size = 16) =>
  labelBox(p, (a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy, label, col, size);

/** Điểm trên đường tròn tâm (cx, cy) ở góc `deg` */
export const pol = (cx: number, cy: number, r: number, deg: number): Pt => [cx + r * Math.cos(deg * RAD), cy - r * Math.sin(deg * RAD)];

export function circ(p: p5, cx: number, cy: number, r: number, col: string = COL.ink, weight = 3, fill: string | null = null) {
  if (fill) p.fill(fill);
  else p.noFill();
  p.stroke(col);
  p.strokeWeight(weight);
  p.circle(cx, cy, r * 2);
}

/** Cung từ góc a1 đến a2 (ngược chiều kim đồng hồ); `pie` = tô hình quạt */
export function arcOf(p: p5, cx: number, cy: number, r: number, a1: number, a2: number, col: string, weight = 5, fill: string | null = null) {
  if (a2 - a1 < 0.05) return;
  if (fill) p.fill(fill);
  else p.noFill();
  p.stroke(col);
  p.strokeWeight(weight);
  if (a2 - a1 >= 359.9) p.circle(cx, cy, r * 2);
  else if (fill) p.arc(cx, cy, r * 2, r * 2, -a2 * RAD, -a1 * RAD, p.PIE);
  else p.arc(cx, cy, r * 2, r * 2, -a2 * RAD, -a1 * RAD);
}

/** Hướng (độ) từ a tới b, trong [0; 360) */
export const dirOf = (a: Pt, b: Pt) => ((Math.atan2(a[1] - b[1], b[0] - a[0]) / RAD) + 360) % 360;

/** Đánh dấu góc nhỏ hơn 180° tại đỉnh v giữa hai tia vA, vB; nhãn nằm trên phân giác */
export function angleAt(p: p5, v: Pt, a: Pt, b: Pt, label: string, col: string, r = 30, size = 16) {
  let from = dirOf(v, a);
  let to = dirOf(v, b);
  if ((to - from + 360) % 360 > 180) [from, to] = [to, from];
  const span = (to - from + 360) % 360;
  if (Math.abs(span - 90) < 0.05) {
    const s = r * 0.55;
    const [ux, uy] = [Math.cos(from * RAD), -Math.sin(from * RAD)];
    const [wx, wy] = [Math.cos(to * RAD), -Math.sin(to * RAD)];
    p.noFill();
    p.stroke(col);
    p.strokeWeight(2);
    p.beginShape();
    p.vertex(v[0] + ux * s, v[1] + uy * s);
    p.vertex(v[0] + (ux + wx) * s, v[1] + (uy + wy) * s);
    p.vertex(v[0] + wx * s, v[1] + wy * s);
    p.endShape();
  } else arcOf(p, v[0], v[1], r, from, from + span, col, 2.5);
  if (label) {
    const at = pol(v[0], v[1], r + size * (span < 40 ? 2 : 1.35), from + span / 2);
    txt(p, label, at[0], at[1], { size, col });
  }
}

// ------------------------------------------------------------ trục số
/** Trục số có n khoảng, mỗi khoảng một đơn vị, bắt đầu từ `from`; trả về hàm đổi số → px */
export function axis(p: p5, y: number, from: number, n: number, { x0 = 70, x1 = 720, every = 1 }: { x0?: number; x1?: number; every?: number } = {}) {
  const X = (v: number) => x0 + ((v - from) * (x1 - x0)) / n;
  p.stroke(COL.text);
  p.strokeWeight(2.5);
  p.line(x0 - 24, y, x1 + 24, y);
  arrowHead(p, x1 + 32, y, 0, COL.text, 12);
  for (let i = 0; i <= n; i++) {
    const v = from + i;
    const big = v % every === 0;
    p.stroke(COL.text);
    p.strokeWeight(big ? 2 : 1);
    p.line(X(v), y - (big ? 8 : 4), X(v), y + (big ? 8 : 4));
    if (big) txt(p, minus(v), X(v), y + 25, { size: 15, col: v === 0 ? COL.text : COL.muted });
  }
  return X;
}

// ------------------------------------------------------------ bảng
export interface Cell {
  s: string;
  col?: string;
  bg?: string;
}

/** Bảng căn giữa theo chiều ngang; hàng đầu và cột đầu là tiêu đề */
export function table(p: p5, y: number, widths: readonly number[], rowH: number, rows: readonly (readonly (string | Cell)[])[], size = 17) {
  const total = widths.reduce((a, b) => a + b, 0);
  const left = 400 - total / 2;
  rows.forEach((row, r) => {
    let x = left;
    row.forEach((c, i) => {
      const cell = typeof c === 'string' ? { s: c } : c;
      p.stroke('#B9C4DA');
      p.strokeWeight(1.2);
      p.fill(cell.bg ?? (r === 0 || i === 0 ? '#EFECFB' : '#FFFFFF'));
      p.rect(x, y + r * rowH, widths[i], rowH);
      if (cell.s) {
        p.textSize(size);
        p.textStyle(p.BOLD);
        const fit = Math.min(1, (widths[i] - 12) / Math.max(1, p.textWidth(cell.s)));
        txt(p, cell.s, x + widths[i] / 2, y + r * rowH + rowH / 2, { size: size * fit, col: cell.col ?? (r === 0 || i === 0 ? COL.ink : COL.text) });
      }
      x += widths[i];
    });
  });
  return { left, right: left + total, bottom: y + rows.length * rowH };
}
