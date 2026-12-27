import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { arrowHead, caption, clamp01, formulaLine } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';
import { axis } from '@/lib/draw/math9';

export interface InequationScene {
  title: string;
  /** mốc và chữ của mốc */
  at: number;
  mark: string;
  /** nghiệm nằm bên phải mốc? có lấy mốc? */
  right: boolean;
  closed: boolean;
  answer: string;
  /** 0..1 thử từng số nguyên, 1..2 tô phần nghiệm */
  t: number;
  done: boolean;
}

export function drawInequation(p: p5, s: InequationScene) {
  drawPaper(p);
  txt(p, s.title, 400, 104, { size: 30, col: COL.ink });
  const n = 14;
  const from = Math.round(s.at) - n / 2;
  const y = 270;
  const X = axis(p, y, from, n);
  const ok = (v: number) => (Math.abs(v - s.at) < 1e-9 ? s.closed : s.right ? v > s.at : v < s.at);
  const k = clamp01(s.t - 1);
  if (k > 0) {
    const end = s.right ? 738 : 52;
    const x = X(s.at) + (end - X(s.at)) * k;
    p.stroke(COL.b);
    p.strokeWeight(8);
    p.line(X(s.at), y, x, y);
    if (k >= 1) arrowHead(p, s.right ? 756 : 34, y, s.right ? 0 : Math.PI, COL.b, 22, 13);
  }
  // thử từng số nguyên: đúng thì xanh, sai thì đỏ
  for (let i = 0; i <= n; i++) {
    if (s.t * (n + 1) < i + 0.5) break;
    const good = ok(from + i);
    p.noStroke();
    p.fill(good ? COL.b : COL.a);
    p.circle(X(from + i), y - 44, 26);
    p.stroke(255);
    p.strokeWeight(3);
    const x = X(from + i);
    if (good) { p.line(x - 6, y - 44, x - 1, y - 39); p.line(x - 1, y - 39, x + 7, y - 50); }
    else { p.line(x - 5, y - 49, x + 5, y - 39); p.line(x + 5, y - 49, x - 5, y - 39); }
  }
  if (s.t >= 1) {
    p.stroke(COL.b);
    p.strokeWeight(4);
    p.fill(s.closed ? COL.b : '#FFFFFF');
    p.circle(X(s.at), y, 18);
    if (s.done && !Number.isInteger(s.at)) txt(p, s.mark, X(s.at), y + 52, { size: 19, col: COL.bText });
  }
  caption(p, s.t < 1 ? 'Thay thử từng số nguyên: số nào làm bất phương trình đúng?' : s.done ? (s.closed ? 'Chấm đặc: lấy cả số ở mốc' : 'Chấm rỗng: không lấy số ở mốc') : 'Các nghiệm lấp đầy một phần của trục số');
  if (s.done) formulaLine(p, s.answer, 420);
}
