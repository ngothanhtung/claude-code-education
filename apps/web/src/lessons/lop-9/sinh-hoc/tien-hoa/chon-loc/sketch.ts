import type p5 from 'p5';
import { gridSpots } from '@/lib/draw/bio';
import { COL } from '@/lib/draw/colors';
import { arrow, caption, clamp01, ease, formulaLine, lerp } from '@/lib/draw/geometry';
import { rand } from '@/lib/draw/fx';
import { txt } from '@/lib/draw/primary';
import { drawPaper } from '@/lib/draw/scene';

const BROWN = '#7A5230';
const GREEN = '#5FA83E';

function beetle(p: p5, x: number, y: number, s: number, brown: boolean, a = 1) {
  const c = p.color(brown ? '#8B5E38' : '#6CBF45');
  c.setAlpha(255 * a);
  const line = p.color(brown ? '#3D2714' : '#2C6417');
  line.setAlpha(255 * a);
  p.stroke(line);
  p.strokeWeight(Math.max(1, s * 0.06));
  for (const d of [-0.2, 0.08, 0.34]) p.line(x - s * 0.44, y + s * (d + 0.06), x + s * 0.44, y + s * (d + 0.06));
  p.fill(c);
  p.ellipse(x, y + s * 0.08, s * 0.62, s * 0.8);
  p.line(x, y - s * 0.28, x, y + s * 0.46);
  p.circle(x, y - s * 0.36, s * 0.32);
}

export interface NaturalScene {
  /** phần trăm bọ nâu qua các thế hệ, share[0] là ban đầu */
  share: readonly number[];
  sN: number;
  sX: number;
  t: number;
  started: boolean;
  done: boolean;
  result: string;
}

export function drawNatural(p: p5, s: NaturalScene) {
  drawPaper(p);
  const G = s.share.length - 1;
  const g = s.done ? G : Math.min(G, Math.floor(s.t));
  const u = s.done ? 0 : s.t - g;
  // nền đất nâu: bọ nâu khó bị chim phát hiện
  p.noStroke();
  p.fill('#C7A47C');
  p.rect(24, 60, 420, 340, 12);
  p.fill('#B48F66');
  for (let i = 0; i < 60; i++) p.ellipse(36 + rand(i, 5) * 396, 70 + rand(i, 9) * 320, 5 + rand(i, 2) * 12, 4);
  const brown = Math.round((s.share[g] / 100) * 60);
  const { at, s: sz } = gridSpots(60, 40, 74, 388, 312);
  // xếp xen kẽ màu, cá thể bị chim ăn mờ dần trong nửa sau của thế hệ
  const order = Array.from({ length: 60 }, (_, i) => i).sort((a, b) => rand(a, 17) - rand(b, 17));
  const isBrown = new Set(order.slice(0, brown));
  at.forEach(([x, y], i) => {
    const b = isBrown.has(i);
    const eaten = rand(i, 31 + g) * 100 > (b ? s.sN : s.sX);
    beetle(p, x + (rand(i, 7) - 0.5) * 8, y + (rand(i, 8) - 0.5) * 8, sz * 0.62, b, eaten ? 1 - ease(clamp01(u * 1.8)) : 1);
  });
  txt(p, `Thế hệ ${g}`, 234, 418, { size: 18, col: COL.ink });
  // đồ thị tỉ lệ bọ nâu
  const [x0, y0, w, h] = [500, 372, 260, 260];
  arrow(p, x0, y0, x0, y0 - h - 26, COL.text, { weight: 2, head: 9 });
  arrow(p, x0, y0, x0 + w + 22, y0, COL.text, { weight: 2, head: 9 });
  for (const v of [0, 50, 100]) {
    p.stroke(COL.inkLine);
    p.strokeWeight(1.2);
    p.line(x0, y0 - (h * v) / 100, x0 + w, y0 - (h * v) / 100);
    txt(p, `${v}%`, x0 - 8, y0 - (h * v) / 100, { size: 13, col: COL.muted, align: 'right' });
  }
  const X = (i: number) => x0 + (w * i) / G;
  s.share.forEach((v, i) => {
    if (i > g) return;
    if (i > 0) {
      p.stroke(BROWN);
      p.strokeWeight(3.5);
      p.line(X(i - 1), y0 - (h * s.share[i - 1]) / 100, X(i), y0 - (h * v) / 100);
    }
    p.noStroke();
    p.fill(BROWN);
    p.circle(X(i), y0 - (h * v) / 100, 11);
    if (G <= 10) txt(p, String(i), X(i), y0 + 16, { size: 14, col: COL.muted });
  });
  txt(p, 'tỉ lệ bọ nâu', x0 + 12, 84, { size: 15, col: BROWN, align: 'left' });
  txt(p, 'thế hệ', x0 + w + 14, y0 + 36, { size: 14, col: COL.muted, align: 'right' });
  p.noStroke();
  p.fill(GREEN);
  caption(p, !s.started ? 'Trên nền đất nâu, chim dễ thấy bọ xanh hơn bọ nâu' : s.done ? 'Đặc điểm thích nghi ngày càng phổ biến trong quần thể' : u < 0.55 ? 'Chim ăn bớt bọ, bọ xanh bị ăn nhiều hơn' : 'Những con sống sót sinh sản, con giống bố mẹ', 32);
  if (s.done) formulaLine(p, s.result, 460);
}

export interface ArtificialScene {
  /** chiều dài trung bình của bắp qua các thế hệ (cm) */
  len: readonly number[];
  t: number;
  started: boolean;
  done: boolean;
  result: string;
  fmt: (x: number) => string;
}

function corn(p: p5, x: number, base: number, h: number) {
  const w = Math.min(46, 12 + h * 0.2);
  p.noStroke();
  p.fill('#7FB069');
  p.ellipse(x - w * 0.42, base - h * 0.2, w * 0.6, h * 0.55);
  p.ellipse(x + w * 0.42, base - h * 0.2, w * 0.6, h * 0.55);
  p.stroke('#B98A12');
  p.strokeWeight(1.2);
  p.fill('#F5CB3C');
  p.ellipse(x, base - h / 2, w, h);
  const ctx = p.drawingContext as CanvasRenderingContext2D;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, base - h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.clip();
  for (let y = base - h; y < base; y += 9) p.line(x - w / 2, y, x + w / 2, y);
  for (let i = -2; i <= 2; i++) p.line(x + (i * w) / 5, base - h, x + (i * w) / 5, base);
  ctx.restore();
}

export function drawArtificial(p: p5, s: ArtificialScene) {
  drawPaper(p);
  const G = s.len.length - 1;
  const max = Math.max(...s.len);
  const k = s.done ? G : s.t;
  const gap = 700 / (G + 1);
  s.len.forEach((L, i) => {
    if (i > k + 0.001) return;
    const u = i === 0 ? 1 : ease(clamp01((k - i + 1) * 1.2));
    const x = 50 + gap * (i + 0.5);
    const hh = lerp(((s.len[i - 1] ?? L) / max) * 290, (L / max) * 290, u);
    corn(p, x, 390, hh);
    txt(p, `${s.fmt(L)} cm`, x, 378 - hh, { size: gap < 80 ? 13 : 15, col: COL.ink });
    txt(p, i === 0 ? 'ban đầu' : `đời ${i}`, x, 426, { size: gap < 80 ? 12 : 15, col: COL.muted });
  });
  caption(p, !s.started ? 'Người trồng muốn có giống ngô bắp dài hơn' : s.done ? 'Tích lũy biến dị có lợi cho con người qua nhiều thế hệ' : 'Mỗi vụ chỉ giữ hạt của những bắp dài nhất để gieo tiếp', 32);
  if (s.done) formulaLine(p, s.result, 456);
}
