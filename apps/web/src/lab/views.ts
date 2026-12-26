import type { Numbers } from '@simbook/sim-core';
import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { contactShadow, shadedSphere } from '@/lib/draw/fx';
import { W, dashedLine, drawPaper, labelBox } from '@/lib/draw/scene';
import { fmt } from '@/lib/format';

/** Hình của một mô hình: chỉ đọc kết quả đã tính, không tự tính vật lý */
export type View = (p: p5, outputs: Numbers, parameters: Readonly<Numbers>) => void;

const GROUND = 440;
const BALL = 18;

const fallingBody: View = (p, { h, v }, { h0, v0, g }) => {
  drawPaper(p);
  // đủ chỗ cho vật được ném lên
  const highest = h0 + (v0 > 0 ? (v0 * v0) / (2 * g) : 0);
  const scale = 350 / highest;
  const x = W / 2;
  const y = GROUND - h * scale;
  p.stroke(COL.text);
  p.strokeWeight(2);
  p.line(120, GROUND, W - 120, GROUND);
  dashedLine(p, 200, GROUND - h0 * scale, W - 200, GROUND - h0 * scale, COL.muted, 1.5, [6, 5]);
  labelBox(p, 160, GROUND - h0 * scale, `${fmt(h0)} m`, COL.ink, 14);
  contactShadow(p, x, GROUND, BALL * 2, h * scale);
  shadedSphere(p, x, y - BALL, BALL, COL.a);
  labelBox(p, x + 110, y - BALL, `v = ${fmt(v, 1)} m/s`, COL.aText, 15);
};

const pendulum: View = (p, { angle }, { L }) => {
  drawPaper(p);
  const length = 130 + 220 * (L / 5);
  const x0 = W / 2;
  const y0 = 80;
  const a = (angle * Math.PI) / 180;
  p.stroke(COL.text);
  p.strokeWeight(5);
  p.line(x0 - 70, y0, x0 + 70, y0);
  dashedLine(p, x0, y0, x0, y0 + length, COL.muted, 1.5, [6, 5]);
  const x = x0 + length * Math.sin(a);
  const y = y0 + length * Math.cos(a);
  p.stroke(COL.text);
  p.strokeWeight(2);
  p.line(x0, y0, x, y);
  shadedSphere(p, x, y, BALL, COL.b, { metal: true });
  labelBox(p, x0, 470, `Góc lệch ${fmt(angle, 1)}°`, COL.ink, 15);
};

/** Theo id mô hình; mô hình chưa có hình thì playground chỉ hiện số đo */
export const VIEWS: Readonly<Record<string, View>> = {
  'physics.falling-body': fallingBody,
  'physics.pendulum': pendulum,
};
