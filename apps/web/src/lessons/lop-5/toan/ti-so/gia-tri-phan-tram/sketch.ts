import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01 } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { TONE, brace, txt } from '@/lib/draw/primary';

export interface PercentScene {
  sale: boolean;
  /** các số đã viết sẵn đơn vị */
  total: string;
  one: string;
  part: string;
  rest: string;
  p: number;
  /** 0..1 chia 100 phần và lấy 1%, 1..2 lấy p% */
  t: number;
  done: boolean;
}

const X = 60;
const W1 = 680;

export function drawPercentTape(p: p5, s: PercentScene) {
  drawPaper(p);
  const y = 160;
  const h = 64;
  const u = W1 / 100;
  const taken = s.t <= 1 ? (s.t > 0 ? 1 : 0) : Math.max(1, s.p * clamp01(s.t - 1));
  p.noStroke();
  p.fill(255);
  p.rect(X, y, W1, h);
  p.fill(TONE.a.fill);
  p.rect(X, y, taken * u, h);
  if (s.sale && s.done) {
    p.fill(TONE.b.fill);
    p.rect(X + s.p * u, y, (100 - s.p) * u, h);
  }
  const k = clamp01(s.t * 2);
  p.stroke('#B9C4DA');
  for (let i = 1; i < 100; i++) {
    if (i / 100 > k && i % 10 !== 0) continue;
    p.strokeWeight(i % 10 === 0 ? 1.8 : 0.7);
    p.line(X + i * u, y, X + i * u, y + h);
  }
  p.noFill();
  p.stroke(COL.ink);
  p.strokeWeight(2.5);
  p.rect(X, y, W1, h);
  for (let i = 0; i <= 10; i++) txt(p, `${i * 10}%`, X + i * 10 * u, y + h + 16, { size: 13, col: COL.muted });

  brace(p, X, X + W1, y - 8, `100% là ${s.total}`, COL.ink, true, 19);
  if (s.t > 1) {
    const end = X + taken * u;
    brace(p, X, end, y + h + 32, s.done ? `${s.p}% là ${s.part}` : `${s.p}% là ?`, COL.aText, false, 18);
    if (s.sale && s.done && s.p < 95) brace(p, end, X + W1, y + h + 32, `còn ${s.rest}`, COL.bText, false, 18);
  }

  caption(p, s.t === 0 ? `Coi ${s.total} là 100%` : s.t <= 1 ? `Chia thành 100 phần bằng nhau, mỗi phần 1% là ${s.one}` : s.done ? `${s.p}% của ${s.total} là ${s.part}` : `Lấy ${s.p} phần như thế`, 42);
  txt(p, s.done ? `1% là ${s.one} nên ${s.p}% là ${s.part}` : 'Tìm giá trị của 1%, rồi nhân với số phần trăm', 400, 400, { size: 21, col: s.done ? COL.text : COL.muted });
}
