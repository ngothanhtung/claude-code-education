import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, ease, formulaLine } from '@/lib/draw/geometry';
import { drawPaper, labelBox } from '@/lib/draw/scene';
import { brace, braceRight, txt } from '@/lib/draw/primary';
import { fmt, fmtG } from '@/lib/format';

export interface GardenScene {
  path: boolean;
  x: number;
  k: number;
  a: number;
  b: number;
  /** diện tích đã cho (m²) */
  area: number;
  equation: string;
  /** 0..1 dựng hình, 1..2 lập phương trình */
  t: number;
  done: boolean;
}

export function drawGarden(p: p5, s: GardenScene) {
  drawPaper(p);
  const [W, H] = s.path ? [s.a + 2 * s.x, s.b + 2 * s.x] : [s.x + s.k, s.x];
  const u = Math.min(500 / W, 250 / H);
  const [w, h] = [W * u, H * u];
  const [x0, y0] = [400 - w / 2, 236 - h / 2];
  const g = ease(clamp01(s.t));
  const name = (expr: string, v: number) => (s.done ? `${fmt(v)} m` : expr);
  if (s.path) {
    const e = s.x * u * g;
    const [gx, gy, gw, gh] = [x0 + s.x * u, y0 + s.x * u, s.a * u, s.b * u];
    p.stroke(COL.rest);
    p.strokeWeight(2.5);
    p.fill('#FBE9C8');
    p.rect(gx - e, gy - e, gw + 2 * e, gh + 2 * e);
    p.stroke('#5E9B4B');
    p.fill('#D5EACB');
    p.rect(gx, gy, gw, gh);
    txt(p, `${s.a} m`, gx + gw / 2, gy + 18, { size: 17, col: '#2F6B1F' });
    txt(p, `${s.b} m`, gx + 30, gy + gh / 2, { size: 17, col: '#2F6B1F' });
    if (s.t >= 1) {
      brace(p, x0, x0 + w, y0 - 6, name(`${s.a} + 2x`, W), COL.ink);
      braceRight(p, x0 + w + 6, y0, y0 + h, name(`${s.b} + 2x`, H), COL.ink);
      p.stroke(COL.a);
      p.strokeWeight(4);
      p.line(gx + gw / 2, gy + gh, gx + gw / 2, gy + gh + s.x * u);
      labelBox(p, gx + gw / 2 + 44, gy + gh + s.x * u + 16, s.done ? `x = ${fmt(s.x)} m` : 'x', COL.aText, 17);
      txt(p, `cả hai: ${fmtG(s.area)} m²`, gx + gw / 2 + 20, gy + gh / 2 + 6, { size: 18, col: COL.ink });
    }
  } else {
    p.noStroke();
    p.fill('#D5EACB');
    p.rect(x0, y0, w * g, h);
    p.noFill();
    p.stroke('#5E9B4B');
    p.strokeWeight(3);
    p.rect(x0, y0, w, h);
    const cut = x0 + s.x * u;
    if (s.t >= 1) {
      p.stroke(COL.rest);
      p.strokeWeight(2);
      p.line(cut, y0, cut, y0 + h);
      brace(p, x0, x0 + w, y0 - 6, name(`x + ${s.k}`, W), COL.ink);
      braceRight(p, x0 + w + 6, y0, y0 + h, name('x', H), COL.aText);
      brace(p, x0, cut, y0 + h + 6, name('x', H), COL.aText, false);
      if (s.k * u > 24) brace(p, cut, x0 + w, y0 + h + 6, `${s.k} m`, COL.restText, false);
      txt(p, `${fmtG(s.area)} m²`, x0 + (s.x * u) / 2, y0 + h / 2, { size: 22, col: '#2F6B1F' });
    }
  }
  caption(p, s.t < 1 ? (s.path ? 'Lối đi rộng đều x mét bao quanh vườn' : 'Gọi chiều rộng mảnh đất là x mét') : 'Biểu diễn hai kích thước theo x rồi viết diện tích', 26);
  if (s.t >= 1.4) formulaLine(p, s.equation, 456);
}
