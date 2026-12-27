import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { TINT, caption, clamp01, ease } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';
import { arcOf, circ, dot, pol, seg, segLabel } from '@/lib/draw/math9';

export interface SectorScene {
  form: 'cung' | 'quat' | 'vanh';
  R: number;
  r: number;
  n: number;
  /** các dòng ở bên phải: tên, giá trị */
  whole: readonly [string, string];
  part: readonly [string, string];
  result: string;
  /** 0..1 cả đường tròn, 1..2 phần cần tính */
  t: number;
  done: boolean;
}

export function drawSector(p: p5, s: SectorScene) {
  drawPaper(p);
  const [cx, cy, r] = [260, 262, 172];
  const O = [cx, cy] as const;
  const k = ease(clamp01(s.t - 1));
  if (s.form === 'vanh') {
    const small = (r * s.r) / s.R;
    circ(p, cx, cy, r, COL.a, 3.5, s.t > 0 ? TINT.a : '#FFFFFF');
    circ(p, cx, cy, small, COL.b, 3.5, k > 0 ? '#FFFFFF' : TINT.a);
    const [M, N] = [pol(cx, cy, r, 32), pol(cx, cy, small, 200)];
    seg(p, O, M, COL.a, 3);
    seg(p, O, N, COL.b, 3);
    segLabel(p, O, M, `R = ${s.R} cm`, COL.aText, 26, -4, 15);
    segLabel(p, O, N, `r = ${s.r} cm`, COL.bText, 0, 22, 15);
  } else {
    circ(p, cx, cy, r, COL.inkLine, 3, '#FFFFFF');
    arcOf(p, cx, cy, r, 0, 360 * clamp01(s.t), COL.b, 4);
    if (s.form === 'quat') arcOf(p, cx, cy, r, 0, s.n * k, COL.a, 3, TINT.a);
    arcOf(p, cx, cy, r, 0, s.n * k, COL.a, 8);
    const M = pol(cx, cy, r, 0);
    seg(p, O, M, COL.ink, 3);
    seg(p, O, pol(cx, cy, r, s.n * k), COL.ink, 3);
    if (k > 0) {
      arcOf(p, cx, cy, 30, 0, s.n * k, COL.restText, 2.5);
      const at = pol(cx, cy, 58, (s.n * k) / 2);
      txt(p, `${s.n}°`, at[0], at[1], { size: 18, col: COL.restText });
    }
    segLabel(p, O, M, `${s.R} cm`, COL.ink, 0, 18, 15);
  }
  dot(p, O, 'O', -16, 14, COL.text);
  if (s.t >= 1) {
    txt(p, s.whole[0], 480, 142, { size: 18, col: COL.bText, align: 'left' });
    txt(p, s.whole[1], 480, 172, { size: 23, col: COL.bText, align: 'left' });
  }
  if (s.t >= 1.5) {
    txt(p, s.part[0], 480, 232, { size: 18, col: COL.aText, align: 'left' });
    txt(p, s.part[1], 480, 262, { size: 23, col: COL.aText, align: 'left' });
  }
  if (s.done) {
    txt(p, 'Kết quả', 480, 322, { size: 18, col: COL.ink, align: 'left' });
    txt(p, s.result, 480, 352, { size: 23, col: COL.ink, align: 'left' });
  }
  caption(p, s.form === 'vanh'
    ? s.t < 1 ? 'Hình tròn lớn bán kính R' : 'Bỏ đi hình tròn nhỏ, phần còn lại là hình vành khuyên'
    : s.t < 1 ? 'Cả vòng ứng với góc 360°' : `Góc ở tâm ${s.n}° ứng với ${s.n}/360 của cả vòng`);
}
