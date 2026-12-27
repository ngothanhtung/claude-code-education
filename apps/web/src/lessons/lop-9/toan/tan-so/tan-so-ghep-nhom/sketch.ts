import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, ease, lerp } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';
import { dot } from '@/lib/draw/math9';

export interface GroupScene {
  relative: boolean;
  from: number;
  h: number;
  m: readonly number[];
  /** nhóm của từng số liệu, theo thứ tự ghi được */
  data: readonly number[];
  xName: string;
  labels: readonly string[];
  /** 0..1 thả số liệu vào nhóm, 1..2 vẽ cột (và đường gấp khúc) */
  t: number;
  done: boolean;
}

export function drawGroups(p: p5, s: GroupScene) {
  drawPaper(p);
  const n = s.data.length;
  const max = Math.max(...s.m);
  const [x0, w, base] = [110, 116, 414];
  const u = 290 / max;
  const k = ease(clamp01(s.t - 1));
  s.m.forEach((m, i) => {
    if (k <= 0) return;
    p.stroke(COL.b);
    p.strokeWeight(2);
    p.fill('#9FD9CF');
    p.rect(x0 + i * w, base - m * u * k, w, m * u * k);
  });
  // mỗi chấm là một số liệu, rơi vào đúng nhóm của nó
  if (k < 1) {
    const seen = s.m.map(() => 0);
    const size = Math.min(13, u * 0.8);
    s.data.forEach((g, i) => {
      const at = clamp01(s.t * (n + 6) / 6 - i / 6);
      const level = seen[g]++;
      const jitter = ((i * 37) % 80) - 40;
      const [sx, sy] = [80 + ((i * 640) / Math.max(1, n - 1)), 66];
      const [ex, ey] = [x0 + (g + 0.5) * w + jitter, base - (level + 0.5) * u];
      p.stroke(255);
      p.strokeWeight(1);
      p.fill(224, 68, 63, 255 * (1 - k));
      p.circle(lerp(sx, ex, ease(at)), lerp(sy, ey, ease(at)), size);
    });
  }
  p.stroke(COL.text);
  p.strokeWeight(2);
  p.line(x0 - 30, base, x0 + 5 * w + 30, base);
  for (let i = 0; i <= 5; i++) {
    const x = x0 + i * w;
    p.stroke(COL.text);
    p.strokeWeight(2);
    p.line(x, base - 6, x, base + 6);
    txt(p, String(s.from + i * s.h), x, base + 22, { size: 17 });
  }
  if (s.done) {
    const pts = s.m.map((m, i) => [x0 + (i + 0.5) * w, base - m * u] as const);
    if (s.relative) {
      p.stroke(COL.a);
      p.strokeWeight(3);
      for (let i = 1; i < pts.length; i++) p.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
      pts.forEach((q) => dot(p, q, '', 0, 0, COL.a));
    }
    pts.forEach((q, i) => txt(p, s.labels[i], q[0], q[1] - 18, { size: 17, col: s.relative ? COL.aText : COL.bText }));
  }
  txt(p, s.xName, 400, base + 52, { size: 16, col: COL.muted });
  caption(p, s.t < 1 ? 'Xếp từng số liệu vào nhóm chứa nó' : s.done && s.relative ? 'Nối trung điểm các đáy trên được biểu đồ dạng đoạn thẳng' : 'Mỗi nhóm là một cột, các cột kề nhau', 28);
}
