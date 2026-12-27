import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, ease, formulaLine, type Pt } from '@/lib/draw/geometry';
import { drawPaper, labelBox, spanArrow } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';
import { angleAt, dashed, dot, seg } from '@/lib/draw/math9';
import { toRad } from '@/lib/format';

const ground = (p: p5, y: number) => {
  p.noStroke();
  p.fill('#D5EACB');
  p.rect(0, y, 800, 30);
  p.stroke('#7DA86B');
  p.strokeWeight(3);
  p.line(0, y, 800, y);
};

export interface TowerScene {
  d: number;
  goc: number;
  e: number;
  dText: string;
  eText: string;
  height: string;
  total: string;
  /** 0..1 ngắm tới đỉnh, 1..2 dựng chiều cao */
  t: number;
  done: boolean;
}

export function drawTower(p: p5, s: TowerScene) {
  drawPaper(p);
  const rise = s.d * Math.tan(toRad(s.goc));
  const H = rise + s.e;
  const u = Math.min(440 / s.d, 300 / H);
  const y0 = 402;
  const bx = 380 + (s.d * u) / 2;
  const ax = 380 - (s.d * u) / 2;
  const top: Pt = [bx, y0 - H * u];
  // chiều cao mắt vẽ tối thiểu 26 px để nhìn rõ người; đường ngang tầm mắt vẽ đúng chỗ đó
  const eye = Math.max(26, s.e * u);
  const E: Pt = [ax, y0 - eye];
  const F: Pt = [bx, y0 - eye];
  ground(p, y0);
  // tháp
  p.stroke(COL.b);
  p.strokeWeight(2);
  p.fill('#CDEFEA');
  p.quad(bx, top[1], bx + 14, top[1], bx + 34, y0, bx, y0);
  for (let y = y0 - 24; y > top[1] + 14; y -= 26) {
    p.fill('#FFFFFF');
    p.rect(bx + 5, y - 6, 8, 10);
  }
  // người quan sát
  p.stroke(COL.text);
  p.strokeWeight(3);
  p.line(ax, y0, ax, y0 - eye + 6);
  p.noStroke();
  p.fill(COL.text);
  p.circle(ax, y0 - eye, 13);

  dashed(p, E[0], E[1], F[0], F[1], COL.muted, 2);
  seg(p, E, top, COL.ink, 3, ease(clamp01(s.t)));
  if (s.t >= 1) {
    angleAt(p, E, F, top, `${s.goc}°`, COL.restText, 46, 18);
    angleAt(p, F, E, top, '', COL.text, 24);
    seg(p, F, top, COL.a, 5, clamp01(s.t - 1));
    dot(p, E, 'A', -18, -8);
    dot(p, F, 'B', 20, 2);
    dot(p, top, 'C', 0, -18);
    labelBox(p, bx + 74, (top[1] + F[1]) / 2, s.done ? s.height : 'BC = ?', COL.aText, 17);
  }
  spanArrow(p, ax, bx, y0 + 50, s.dText);
  txt(p, s.eText, ax - 12, y0 - eye / 2, { size: 15, col: COL.muted, align: 'right' });
  caption(p, s.t < 1 ? 'Ngắm từ mắt người quan sát tới đỉnh tháp' : 'Tam giác ABC vuông tại B: biết một cạnh góc vuông và một góc nhọn');
  if (s.done) formulaLine(p, s.total, 480);
}

export interface LadderScene {
  L: number;
  goc: number;
  lText: string;
  height: string;
  foot: string;
  t: number;
  done: boolean;
}

export function drawLadder(p: p5, s: LadderScene) {
  drawPaper(p);
  const u = 316 / s.L;
  const y0 = 402;
  const wall = 540;
  const a = toRad(s.goc);
  const k = ease(clamp01(s.t));
  // thang được dựng dần từ thấp lên đúng góc
  const now = toRad(15) + (a - toRad(15)) * k;
  const foot: Pt = [wall - s.L * u * Math.cos(now), y0];
  const top: Pt = [wall, y0 - s.L * u * Math.sin(now)];
  ground(p, y0);
  p.stroke('#B9C4DA');
  p.strokeWeight(1.5);
  p.fill('#EEF1F7');
  p.rect(wall, 60, 60, y0 - 60);
  for (let y = 80; y < y0; y += 24) p.line(wall, y, wall + 60, y);
  // hai thanh dọc và các bậc
  const n: Pt = [Math.sin(now) * 7, Math.cos(now) * 7];
  seg(p, [foot[0] - n[0], foot[1] - n[1]], [top[0] - n[0], top[1] - n[1]], COL.rest, 4);
  seg(p, foot, top, COL.ink, 4);
  for (let i = 1; i < 12; i++) {
    const q = i / 12;
    const at: Pt = [foot[0] + (top[0] - foot[0]) * q, foot[1] + (top[1] - foot[1]) * q];
    seg(p, at, [at[0] - n[0], at[1] - n[1]], COL.rest, 3);
  }
  if (s.t >= 1) {
    const A: Pt = [wall, y0];
    angleAt(p, foot, A, top, `${s.goc}°`, COL.restText, 40, 18);
    angleAt(p, A, foot, top, '', COL.text, 24);
    seg(p, A, top, COL.a, 5, clamp01(s.t - 1));
    seg(p, A, foot, COL.b, 5, clamp01(s.t - 1));
    dot(p, foot, 'B', -18, 4);
    dot(p, A, 'A', 16, 14);
    dot(p, top, 'C', 18, -14);
    labelBox(p, wall + 66, (y0 + top[1]) / 2, s.done ? s.height : 'AC = ?', COL.aText, 17);
    labelBox(p, (wall + foot[0]) / 2, y0 + 48, s.done ? s.foot : 'AB = ?', COL.bText, 17);
  }
  labelBox(p, (foot[0] + top[0]) / 2 - 62, (foot[1] + top[1]) / 2 - 16, s.lText, COL.ink, 17);
  caption(p, s.t < 1 ? 'Dựng thang vào tường' : 'Tam giác ABC vuông tại A, thang là cạnh huyền BC');
}
