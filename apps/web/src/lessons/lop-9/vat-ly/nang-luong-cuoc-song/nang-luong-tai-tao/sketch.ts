import type p5 from 'p5';
import { flow, lamp, wire } from '@/lib/draw/circuit';
import { COL } from '@/lib/draw/colors';
import { arrow, caption, clamp01, formulaLine, poly, type Pt } from '@/lib/draw/geometry';
import { halo } from '@/lib/draw/math9';
import { txt } from '@/lib/draw/primary';
import { drawPaper, labelBox } from '@/lib/draw/scene';
import { fmt } from '@/lib/format';

export interface SolarScene {
  S: number;
  eta: number;
  /** 0..1 nắng tới pin, 1..2 sản xuất điện */
  t: number;
  started: boolean;
  done: boolean;
  Pe: string;
  /** số chỉ công tơ lúc này */
  kwh: number;
  full: string;
}

export function drawSolar(p: p5, s: SolarScene) {
  drawPaper(p);
  const sun = clamp01(s.t);
  const run = clamp01(s.t - 1);
  p.noStroke();
  p.fill('#CFE7B8');
  p.rect(0, 416, 800, 16);
  // Mặt Trời
  p.fill(255, 210, 70, 90);
  p.circle(110, 110, 100 + 4 * Math.sin(performance.now() / 500));
  p.fill('#F6B72C');
  p.circle(110, 110, 70);
  // nhà
  poly(p, [[250, 262], [560, 262], [560, 416], [250, 416]], '#FBF3E4', '#B79F78', 2.5);
  poly(p, [[222, 268], [380, 132], [588, 268]], '#C96B4B', '#9C4C31', 2.5);
  // tấm pin nằm trên mái bên trái, số ô tăng theo diện tích
  const at = (u: number, w: number): Pt => [236 + 138 * u - 9 * w, 256 - 119 * u - 11 * w];
  const n = Math.max(1, Math.round(s.S / 10));
  for (let i = 0; i < n; i++) {
    const [u0, u1] = [0.06 + (0.88 * i) / 6, 0.06 + (0.88 * (i + 0.92)) / 6];
    poly(p, [at(u0, 0), at(u1, 0), at(u1, 1), at(u0, 1)], '#2C4C8F', '#DCE6F7', 1.5);
  }
  for (let i = 0; i < 4; i++) {
    const to = at(0.14 + i * 0.22, 1.4);
    arrow(p, 110 + (to[0] - 110) * 0.32, 110 + (to[1] - 110) * 0.32, to[0], to[1], '#E89A1C', { weight: 4, head: 12, k: sun });
  }
  // mạch điện trong nhà: pin → bộ đổi điện → đèn → công tơ
  const line: Pt[] = [[300, 224], [300, 340], [640, 340]];
  wire(p, line, 3);
  if (run > 0 && !s.done) flow(p, line, (performance.now() / 1000) * 60);
  p.stroke('#7C8AA5');
  p.strokeWeight(2);
  p.fill('#FFFFFF');
  p.rect(276, 316, 76, 48, 6);
  txt(p, 'bộ đổi điện', 314, 340, { size: 12, col: COL.ink });
  p.stroke(COL.text);
  p.strokeWeight(2);
  p.line(460, 340, 460, 318);
  lamp(p, 460, 300, run > 0 ? 1 : 0, 16);
  // công tơ
  p.stroke('#5B6478');
  p.strokeWeight(3);
  p.fill('#F2F5FB');
  p.rect(640, 280, 124, 116, 10);
  p.noStroke();
  p.fill('#1D2540');
  p.rect(654, 300, 96, 38, 4);
  txt(p, fmt(s.kwh, 2), 702, 319, { size: 20, col: '#9FF0C8' });
  txt(p, 'kWh', 702, 362, { size: 16, col: COL.muted });
  halo(p, `${s.S} m² pin mặt trời`, 560, 170, { size: 16, col: COL.bText });
  if (run > 0) labelBox(p, 500, 372, s.done ? `công suất ${s.Pe}` : 'công suất ? kW', COL.ink, 14);
  caption(p, !s.started ? 'Pin mặt trời trên mái nhà' : s.t < 1 ? 'Ánh sáng Mặt Trời truyền tới tấm pin' : s.done ? `Pin chuyển ${s.eta}% năng lượng ánh sáng thành điện năng` : 'Pin mặt trời chuyển năng lượng ánh sáng thành điện năng');
  if (s.done) formulaLine(p, `Điện năng sản xuất: ${s.full}`, 462);
}

export interface WindScene {
  v: number;
  H: number;
  /** 0..1 khối không khí đi qua cánh quạt, 1..2 phát điện */
  t: number;
  started: boolean;
  done: boolean;
  W: string;
  Pe: string;
}

export function drawWind(p: p5, s: WindScene) {
  drawPaper(p);
  const now = performance.now() / 1000;
  const on = s.started && !s.done;
  p.noStroke();
  p.fill('#CFE7B8');
  p.rect(0, 416, 800, 16);
  const [hx, hy, R] = [500, 210, 128];
  // khối không khí đi qua cánh quạt trong 1 giây: hình trụ dài v mét
  const L = 8.5 * s.v;
  const x1 = hx - 30 + (L + 30) * clamp01(s.t);
  p.fill(140, 190, 240, 60);
  p.stroke('#7FB2E0');
  p.strokeWeight(2);
  p.rect(x1 - L, hy - R, L, R * 2);
  p.fill(140, 190, 240, 90);
  p.ellipse(x1 - L, hy, 40, R * 2);
  p.ellipse(x1, hy, 40, R * 2);
  // vệt gió
  for (let i = 0; i < 9; i++) {
    const y = hy - R + 16 + i * 28;
    const x = 30 + ((i * 97 + (on ? now * s.v * 26 : 0)) % 380);
    arrow(p, x, y, x + 26 + s.v * 3, y, '#6F9CCB', { weight: 2.5, head: 9 });
  }
  // cột, cánh quạt (nhìn hơi nghiêng)
  poly(p, [[hx - 5, hy], [hx + 5, hy], [hx + 11, 418], [hx - 11, 418]], '#F2F5FB', '#7C8AA5', 2);
  const turn = on ? now * (0.5 + s.v * 0.14) : 0.35;
  for (let b = 0; b < 3; b++) {
    const a = turn + (b * 2 * Math.PI) / 3;
    const pt = (r: number, w: number): Pt => [hx + 0.42 * (r * Math.sin(a) + w * Math.cos(a)), hy - (r * Math.cos(a) - w * Math.sin(a))];
    poly(p, [pt(0, -5), pt(26, -10), pt(R - 4, -2), pt(R - 4, 2), pt(20, 7)], '#FFFFFF', '#5B6478', 2);
  }
  p.noStroke();
  p.fill('#5B6478');
  p.circle(hx, hy, 20);
  // sơ đồ năng lượng ở bên phải
  const k = clamp01(s.t - 1);
  const bar = (x: number, h: number, col: string, name: string, val: string) => {
    p.noStroke();
    p.fill(COL.track);
    p.rect(x, 170, 46, 200, 6);
    p.fill(col);
    p.rect(x, 370 - h, 46, h, 6);
    txt(p, name, x + 23, 388, { size: 14, col: COL.text });
    if (s.done) halo(p, val, x + 23, 370 - h - 14, { size: 14, col });
  };
  if (s.t >= 1) {
    bar(650, 200 * k, COL.b, 'gió', s.W);
    bar(724, 2 * s.H * k, COL.ink, 'điện', s.H + '%');
  }
  halo(p, `gió ${s.v} m/s`, 90, 72, { size: 17, col: COL.ink });
  caption(p, !s.started ? 'Không khí chuyển động (gió) có động năng' : s.t < 1 ? `Trong 1 giây, khối không khí dài ${s.v} m đi qua cánh quạt` : s.done ? `${s.H}% động năng của gió thành điện năng` : 'Cánh quạt quay máy phát: động năng thành điện năng');
  if (s.done) formulaLine(p, `Công suất điện: ${s.Pe}`, 462);
}
