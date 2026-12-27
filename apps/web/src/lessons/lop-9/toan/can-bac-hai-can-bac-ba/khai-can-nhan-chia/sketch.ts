import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { TINT, caption, clamp01, ease, formulaLine } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { brace, braceRight, tape, txt } from '@/lib/draw/primary';

export interface RootScene {
  divide: boolean;
  p: number;
  q: number;
  k: number;
  /** tên hai cạnh (hoặc hai đoạn), kết quả */
  first: string;
  second: string;
  result: string;
  /** 0..1 dựng hai cạnh, 1..2 xếp ô */
  t: number;
  done: boolean;
}

const rootName = (k: number) => (k === 1 ? '1' : `√${k}`);

export function drawRoots(c: p5, s: RootScene) {
  drawPaper(c);
  if (s.divide) return drawQuotient(c, s);
  const unit = Math.min(64, 560 / s.p, 262 / s.q);
  const [w, h] = [s.p * unit, s.q * unit];
  const [x0, y0] = [400 - w / 2, 236 - h / 2];
  const k = ease(clamp01(s.t));
  const count = Math.floor(clamp01(s.t - 1) * s.p * s.q + 1e-6);
  for (let i = 0; i < count; i++) {
    c.stroke(COL.a);
    c.strokeWeight(1.5);
    c.fill(TINT.a);
    c.rect(x0 + (i % s.p) * unit, y0 + Math.floor(i / s.p) * unit, unit, unit);
    if (unit > 30) txt(c, String(s.k), x0 + ((i % s.p) + 0.5) * unit, y0 + (Math.floor(i / s.p) + 0.5) * unit, { size: Math.min(20, unit * 0.42), col: COL.aText });
  }
  c.noFill();
  c.stroke(COL.inkLine);
  c.strokeWeight(3);
  if (s.t < 1) c.rect(x0, y0, w, h);
  c.stroke(COL.text);
  c.line(x0, y0, x0 + w * k, y0);
  c.stroke(COL.b);
  c.line(x0 + w, y0, x0 + w, y0 + h * k);
  if (s.t >= 1) {
    c.stroke(COL.text);
    c.rect(x0, y0, w, h);
    brace(c, x0, x0 + w, y0 - 6, `${s.first} (${s.p} đoạn ${rootName(s.k)})`, COL.ink);
    braceRight(c, x0 + w + 6, y0, y0 + h, s.second, COL.bText);
  }
  caption(c, s.t < 1 ? `Dựng hình chữ nhật có hai cạnh ${s.first} và ${s.second}` : s.done ? `${s.p} × ${s.q} ô vuông, mỗi ô có diện tích ${s.k}` : `Mỗi ô vuông có cạnh ${rootName(s.k)}, diện tích ${s.k}`, 28);
  if (s.done) formulaLine(c, s.result, 450);
}

/** Hai đoạn thẳng cùng ghép từ các đoạn √k: thương là tỉ số của số đoạn */
function drawQuotient(c: p5, s: RootScene) {
  const unit = Math.min(74, 600 / Math.max(s.p, s.q));
  const rows = [
    { n: s.p, y: 170, name: s.first, tone: 'a' as const, col: COL.aText, from: 0 },
    { n: s.q, y: 300, name: s.second, tone: 'b' as const, col: COL.bText, from: 1 },
  ];
  for (const r of rows) {
    const k = clamp01(s.t - r.from);
    const n = Math.round(r.n * k);
    tape(c, 100, r.y, unit, r.n, r.tone, n, 40);
    for (let i = 0; i < n; i++) if (unit > 34) txt(c, rootName(s.k), 100 + (i + 0.5) * unit, r.y, { size: 17, col: r.col });
    if (k >= 1) brace(c, 100, 100 + r.n * unit, r.y - 24, `${r.name}: ${r.n} đoạn`, r.col);
  }
  caption(c, s.t < 1 ? `Chia đoạn ${s.first} thành các đoạn ${rootName(s.k)}` : s.done ? 'Thương bằng tỉ số của số đoạn' : `Chia đoạn ${s.second} thành các đoạn ${rootName(s.k)}`);
  if (s.done) formulaLine(c, s.result, 420);
}
