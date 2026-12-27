import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, formulaLine, poly, type Pt } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';
import { dot, graph, guides, plane } from '@/lib/draw/math9';

export interface CubeScene {
  V: number;
  edge: number;
  edgeText: string;
  /** 0..1 xếp từng lớp */
  t: number;
  done: boolean;
}

/** Hình lập phương vẽ phối cảnh song song, xếp dần từng lớp 1 cm */
export function drawCube(p: p5, s: CubeScene) {
  drawPaper(p);
  const u = 172 / Math.max(3, s.edge);
  const [cx, cy] = [330, 410];
  // trục x sang phải, trục y ra sau (chếch phải), trục z lên trên
  const P = (x: number, y: number, z: number): Pt => [cx + (x - y) * u * 0.87, cy - (x + y) * u * 0.42 - z * u];
  const e = s.edge;
  const h = e * clamp01(s.t);
  const face = (pts: Pt[], fill: string) => poly(p, pts, fill, COL.ink, 2);
  // viền của khối đủ thể tích
  p.noFill();
  p.stroke(COL.inkLine);
  p.strokeWeight(1.5);
  for (const [a, b] of [[P(0, 0, 0), P(0, 0, e)], [P(e, 0, 0), P(e, 0, e)], [P(0, e, 0), P(0, e, e)], [P(0, 0, e), P(e, 0, e)], [P(0, 0, e), P(0, e, e)], [P(e, 0, e), P(e, e, e)], [P(0, e, e), P(e, e, e)]] as const) p.line(a[0], a[1], b[0], b[1]);
  if (h > 0) {
    face([P(0, 0, 0), P(e, 0, 0), P(e, 0, h), P(0, 0, h)], '#F4A9A6');
    face([P(0, 0, 0), P(0, e, 0), P(0, e, h), P(0, 0, h)], '#EE8F8B');
    face([P(0, 0, h), P(e, 0, h), P(e, e, h), P(0, e, h)], '#F9D3D1');
    p.stroke(COL.ink);
    p.strokeWeight(0.8);
    const ln = (a: Pt, b: Pt) => p.line(a[0], a[1], b[0], b[1]);
    for (let i = 1; i < e; i++) {
      ln(P(i, 0, 0), P(i, 0, h));
      ln(P(0, i, 0), P(0, i, h));
      ln(P(i, 0, h), P(i, e, h));
      ln(P(0, i, h), P(e, i, h));
      if (i < h) {
        ln(P(0, 0, i), P(e, 0, i));
        ln(P(0, 0, i), P(0, e, i));
      }
    }
  }
  const right = P(e / 2, 0, 0);
  txt(p, s.done ? `${s.edgeText} cm` : '? cm', right[0] + 14, right[1] + 22, { size: 19, col: COL.aText, align: 'left' });
  txt(p, 'Thể tích', 640, 180, { size: 18, col: COL.muted });
  txt(p, `${s.V} cm³`, 640, 212, { size: 28, col: COL.ink });
  if (s.done) {
    txt(p, 'Cạnh', 640, 272, { size: 18, col: COL.muted });
    txt(p, `${s.edgeText} cm`, 640, 304, { size: 28, col: COL.aText });
  }
  caption(p, s.done ? `Căn bậc ba của ${s.V} là độ dài cạnh hình lập phương` : 'Xếp từng lớp cao 1 cm cho đến khi đủ thể tích');
}

export interface CubeRootScene {
  a: number;
  b: number;
  x: number;
  name: string;
  result: string;
  t: number;
  done: boolean;
}

export function drawCubeRoot(p: p5, s: CubeRootScene) {
  drawPaper(p);
  const v = plane(p);
  graph(p, v, (x) => Math.cbrt(s.a * x + s.b), COL.a, clamp01(s.t));
  p.noStroke();
  p.fill(255, 235);
  p.rect(68, 64, 170, 28, 5);
  txt(p, s.name, 76, 78, { size: 18, col: COL.aText, align: 'left' });
  if (s.t > 1) {
    const y = Math.cbrt(s.a * s.x + s.b);
    guides(p, v, s.x, y);
    dot(p, [v.X(s.x), v.Y(y)], s.done ? s.result : '?', 0, y < 0 ? 24 : -20);
  }
  caption(p, s.t < 1 ? 'Căn thức bậc ba có giá trị với mọi x, kể cả khi biểu thức dưới dấu căn âm' : 'Thay x vào biểu thức dưới dấu căn');
  if (s.done) formulaLine(p, `x = ${String(s.x).replace('-', '−')}: giá trị của căn thức ${s.result.startsWith('≈') ? '' : '= '}${s.result}`, 462);
}
