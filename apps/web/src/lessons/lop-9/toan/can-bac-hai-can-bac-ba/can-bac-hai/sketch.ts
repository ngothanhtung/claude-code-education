import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { TINT, caption, clamp01, ease, formulaLine } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { brace, txt } from '@/lib/draw/primary';
import { axis, dashed, dot, graph, guides, plane } from '@/lib/draw/math9';

export interface SquareScene {
  n: number;
  /** "7" hoặc "≈ 4,47" */
  root: string;
  /** 0..1 hình vuông lớn dần, 1..2 đặt hai căn bậc hai lên trục số */
  t: number;
  done: boolean;
}

/** Hình vuông diện tích n: cạnh là căn bậc hai số học của n */
export function drawSquareRoot(p: p5, s: SquareScene) {
  drawPaper(p);
  const side = Math.sqrt(s.n);
  const unit = 268 / Math.max(5, Math.ceil(side));
  const k = ease(clamp01(s.t));
  const now = side * k;
  const [x0, y0] = [400 - (side * unit) / 2, 338];
  p.noStroke();
  p.fill(TINT.a);
  p.rect(x0, y0 - now * unit, now * unit, now * unit);
  p.stroke(COL.aLight);
  p.strokeWeight(1);
  for (let i = 1; i < now; i++) {
    p.line(x0 + i * unit, y0, x0 + i * unit, y0 - now * unit);
    p.line(x0, y0 - i * unit, x0 + now * unit, y0 - i * unit);
  }
  p.noFill();
  p.stroke(COL.a);
  p.strokeWeight(3);
  p.rect(x0, y0 - side * unit, side * unit, side * unit);
  if (s.t >= 1) txt(p, `${s.n} cm²`, 400, y0 - (side * unit) / 2, { size: 26, col: COL.aText });
  txt(p, s.done ? `cạnh ${s.root} cm` : 'cạnh ? cm', x0 + side * unit + 14, y0 - (side * unit) / 2, { size: 18, col: COL.aText, align: 'left' });

  const X = axis(p, 404, -13, 26, { every: 1, x0: 60, x1: 730 });
  const r = clamp01(s.t - 1);
  if (r > 0) {
    dot(p, [X(side * ease(r)), 404], '', 0, 0, COL.a);
    dot(p, [X(-side * ease(r)), 404], '', 0, 0, COL.b);
    if (s.done) {
      txt(p, `√${s.n}`, X(side), 380, { size: 17, col: COL.aText });
      txt(p, `−√${s.n}`, X(-side), 380, { size: 17, col: COL.bText });
    }
  }
  caption(p, s.t < 1 ? `Hình vuông diện tích ${s.n} cm² có cạnh bao nhiêu?` : s.done ? 'Hai căn bậc hai là hai số đối nhau' : 'Hai số nào có bình phương bằng diện tích đó?');
}

export interface RadicalScene {
  a: number;
  b: number;
  x: number;
  name: string;
  /** mốc của điều kiện xác định, chữ của mốc */
  edge: number;
  condition: string;
  result: string;
  /** 0..1 tìm điều kiện xác định, 1..2 tính giá trị tại x */
  t: number;
  done: boolean;
}

/** Đồ thị của căn thức √(ax + b): chỉ có ở phần ax + b ≥ 0 */
export function drawRadical(p: p5, s: RadicalScene) {
  drawPaper(p);
  const v = plane(p, { oy: 340, ux: 34, uy: 34 });
  const [bx, by, bw, bh] = v.box;
  const cut = Math.max(bx, Math.min(bx + bw, v.X(s.edge)));
  // phần không xác định
  p.noStroke();
  p.fill(232, 162, 58, 46);
  if (s.a > 0) p.rect(bx, by, cut - bx, bh);
  else p.rect(cut, by, bx + bw - cut, bh);
  if (cut > bx && cut < bx + bw) dashed(p, cut, by, cut, by + bh, COL.rest, 2.5);
  graph(p, v, (x) => Math.sqrt(s.a * x + s.b), COL.a, clamp01(s.t));
  p.fill(255, 235);
  p.noStroke();
  p.rect(68, 64, 170, 28, 5);
  txt(p, s.name, 76, 78, { size: 18, col: COL.aText, align: 'left' });
  const inside = s.a * s.x + s.b;
  if (s.t > 1) {
    const y = inside >= 0 ? Math.sqrt(inside) : 0;
    if (inside >= 0) guides(p, v, s.x, y);
    dot(p, [v.X(s.x), v.Y(y)], s.done ? s.result : '?', 0, inside >= 0 ? -22 : 34, inside >= 0 ? COL.ink : COL.restText);
  }
  caption(p, s.t < 1 ? 'Phần tô cam: biểu thức dưới dấu căn âm, căn thức không xác định' : inside >= 0 ? 'Thay x vào biểu thức dưới dấu căn' : 'Giá trị này của x không thỏa mãn điều kiện xác định');
  if (s.done) formulaLine(p, `Điều kiện xác định: ${s.condition}`, 462);
}
