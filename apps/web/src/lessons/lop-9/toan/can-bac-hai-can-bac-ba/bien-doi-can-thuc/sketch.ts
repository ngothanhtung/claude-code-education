import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { TINT, caption, clamp01, ease, formulaLine } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { TONE, brace, expr, txt, type ToneKey } from '@/lib/draw/primary';

/** Đoạn thẳng ghép từ `n` đoạn √m, bắt đầu từ x */
function blocks(p: p5, x: number, y: number, unit: number, n: number, name: string, tone: ToneKey, crossed = false) {
  const c = TONE[tone];
  for (let i = 0; i < n; i++) {
    p.stroke(c.line);
    p.strokeWeight(2);
    p.fill(crossed ? '#FFFFFF' : c.fill);
    p.rect(x + i * unit, y - 21, unit, 42);
    if (unit > 34) txt(p, name, x + (i + 0.5) * unit, y, { size: 17, col: c.text });
    if (crossed) {
      p.stroke(COL.rest);
      p.strokeWeight(2.5);
      p.line(x + i * unit + 4, y + 17, x + (i + 1) * unit - 4, y - 17);
    }
  }
}

export interface LengthScene {
  p: number;
  q: number;
  r: number;
  m: number;
  /** chỉ đưa thừa số ra ngoài dấu căn (một đoạn) */
  single: boolean;
  names: readonly [string, string, string];
  result: string;
  t: number;
  done: boolean;
}

export function drawLengths(p: p5, s: LengthScene) {
  drawPaper(p);
  const root = `√${s.m}`;
  if (s.single) {
    const unit = Math.min(90, 620 / s.p);
    const x0 = 400 - (s.p * unit) / 2;
    p.strokeWeight(4);
    p.stroke(COL.inkLine);
    p.line(x0, 170, x0 + s.p * unit, 170);
    p.stroke(COL.text);
    p.line(x0, 170, x0 + s.p * unit * ease(clamp01(s.t)), 170);
    if (s.t >= 1) {
      brace(p, x0, x0 + s.p * unit, 160, s.names[0], COL.ink, true, 22);
      blocks(p, x0, 270, unit, Math.round(s.p * clamp01(s.t - 1)), root, 'a');
    }
    caption(p, s.t < 1 ? `Đoạn thẳng dài ${s.names[0]}` : s.done ? `Đoạn thẳng gồm ${s.p} đoạn, mỗi đoạn dài ${root}` : `Xếp các đoạn dài ${root}`);
  } else {
    const total = s.p + s.q;
    const unit = Math.min(74, 640 / total);
    const x0 = 400 - (total * unit) / 2;
    const step = Math.min(3, Math.floor(s.t + 1e-6));
    blocks(p, x0, 170, unit, s.p, root, 'a');
    brace(p, x0, x0 + s.p * unit, 144, s.names[0], COL.aText);
    if (step >= 1) {
      blocks(p, x0 + s.p * unit, 170, unit, s.q, root, 'b');
      brace(p, x0 + s.p * unit, x0 + total * unit, 144, s.names[1], COL.bText);
    }
    if (step >= 2) {
      blocks(p, x0 + (total - s.r) * unit, 170, unit, s.r, root, 'b', true);
      brace(p, x0 + (total - s.r) * unit, x0 + total * unit, 196, `bớt ${s.names[2]}`, COL.restText, false);
      blocks(p, x0, 320, unit, total - s.r, root, 'ink');
    }
    caption(p, step < 1 ? `Viết ${s.names[0]} thành các đoạn ${root}` : step < 2 ? `Thêm ${s.names[1]}, cũng gồm các đoạn ${root}` : `Bớt ${s.names[2]}, rồi đếm số đoạn còn lại`);
  }
  if (s.done) formulaLine(p, s.result, 420);
}

export interface RationalizeScene {
  a: number;
  m: number;
  /** kết quả sau khi rút gọn: tử, mẫu */
  top: string;
  bottom: string;
  t: number;
  done: boolean;
}

/** Trục căn thức ở mẫu: hình vuông cạnh √m có diện tích m, là số nguyên */
export function drawRationalize(p: p5, s: RationalizeScene) {
  drawPaper(p);
  const root = `√${s.m}`;
  const k = ease(clamp01(s.t));
  const side = 150;
  const [x, y] = [120, 300];
  p.noStroke();
  p.fill(TINT.b);
  p.rect(x, y - side * k, side, side * k);
  p.noFill();
  p.stroke(COL.b);
  p.strokeWeight(3);
  p.rect(x, y - side, side, side);
  txt(p, root, x + side / 2, y + 20, { size: 20, col: COL.bText });
  txt(p, root, x - 26, y - side / 2, { size: 20, col: COL.bText });
  if (s.t >= 1) txt(p, `diện tích ${s.m}`, x + side / 2, y - side / 2, { size: 19, col: COL.bText });
  const col = COL.ink;
  if (s.t < 1) expr(p, [[s.a, root]], 540, 225, { size: 34, col });
  else expr(p, [[s.a, root], '=', [`${s.a} × ${root}`, `${root} × ${root}`]], 540, 170, { size: 28, col });
  if (s.t >= 1.5) expr(p, ['=', [s.a === 1 ? root : `${s.a}${root}`, s.m]], 540, 270, { size: 28, col });
  if (s.done && s.bottom !== String(s.m)) expr(p, s.bottom === '1' ? ['=', s.top] : ['=', [s.top, s.bottom]], 540, 360, { size: 28, col });
  caption(p, s.t < 1 ? `Mẫu số ${root} là cạnh của hình vuông có diện tích ${s.m}` : 'Nhân cả tử và mẫu với cùng căn đó để mẫu hết dấu căn');
}
