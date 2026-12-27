import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, formulaLine } from '@/lib/draw/geometry';
import { drawLensDiagram } from '@/lib/draw/lens';
import { labelBox } from '@/lib/draw/scene';
import { fmt } from '@/lib/format';

// ------------------------------------------------------------
// Kính lúp: vật trong khoảng tiêu cự, mắt đặt sau kính
// ------------------------------------------------------------
export function drawMagnifier(p: p5, s: { f: number; d: number; t: number; G: number }) {
  p.background(255);
  // thu nhỏ hình khi ảnh ở xa, nhưng không quá 3 lần để vẫn thấy rõ vật và tiêu điểm
  const near = 200 / s.f;
  const far = (s.d * s.f) / (s.f - s.d);
  const scale = Math.max(near / 3, Math.min(near, 430 / far));
  drawLensDiagram(p, { type: 'hoitu', f: s.f, d: s.d, h: 1, t: s.t, lensX: 470, scale, vscale: Math.max(20, Math.min(34, 170 / (far / s.d))) });
  drawEye(p, 700, 270);
  if (s.t <= 0) caption(p, 'Đặt vật nhỏ trong khoảng tiêu cự của kính lúp (d < f)');
  else if (s.t < 2) caption(p, 'Hai tia ló đi ra loe rộng, không gặp nhau sau kính');
  else caption(p, `Mắt nhìn thấy ảnh ảo, cùng chiều, lớn hơn vật; G = 25/f = ${fmt(s.G)}x`);
}

function drawEye(p: p5, x: number, y: number) {
  p.noFill();
  p.stroke(COL.text);
  p.strokeWeight(2.5);
  p.arc(x + 30, y, 60, 46, Math.PI * 0.62, Math.PI * 1.38);
  p.noStroke();
  p.fill(COL.text);
  p.circle(x + 10, y, 14);
  p.fill(255);
  p.circle(x + 8, y - 3, 4);
  labelBox(p, x + 24, y + 40, 'mắt', COL.muted, 12);
}

// ------------------------------------------------------------
// Bài tập thấu kính: ảnh thật cao gấp k lần vật
// ------------------------------------------------------------
export function drawRealImage(p: p5, s: { f: number; d: number; h: number; k: number; t: number; done: boolean }) {
  p.background(255);
  const lensX = Math.min(520, Math.max(230, 60 + (700 * s.d) / (s.d * (1 + s.k))));
  drawLensDiagram(p, { type: 'hoitu', f: s.f, d: s.d, h: s.h, t: s.t, lensX, axisY: 240, vscale: Math.min(26, 170 / (s.h * Math.max(1, s.k))) });
  if (s.t <= 0) caption(p, "Vật AB đặt trước thấu kính hội tụ");
  else if (s.t < 1) caption(p, "Tia song song với trục chính cho tia ló đi qua F'");
  else if (s.t < 2) caption(p, 'Tia đi qua quang tâm O truyền thẳng');
  else caption(p, "Hai tia ló cắt nhau tại B': ảnh thật, ngược chiều với vật");
  if (s.done) formulaLine(p, `OA' = ${fmt(s.k * s.d)} cm;  f = ${fmt((s.k * s.d) / (s.k + 1))} cm`, 466);
}
