import type p5 from 'p5';
import { drawTrait, gridSpots, pea, punnett } from '@/lib/draw/bio';
import { COL } from '@/lib/draw/colors';
import { arrow, caption, clamp01, formulaLine } from '@/lib/draw/geometry';
import { txt } from '@/lib/draw/primary';
import { drawPaper } from '@/lib/draw/scene';
import { dominant, type Cross, type TraitId } from '@/lib/genetics';

export interface MendelScene {
  cross: Cross;
  mother: string;
  father: string;
  /** null: hai cặp tính trạng (màu hạt và hình dạng hạt) */
  trait: TraitId | null;
  /** 0..1 giao tử, 1..2 điền các ô, 2..3 đếm kiểu hình */
  t: number;
  started: boolean;
  done: boolean;
  classes: readonly { flags: readonly boolean[]; name: string; n: number }[];
  result: string;
}

export function drawMendel(p: p5, s: MendelScene) {
  drawPaper(p);
  const { rows, cols, cells } = s.cross;
  const two = s.trait === null;
  const icon = (flags: readonly boolean[], x: number, y: number, r: number) =>
    s.trait ? drawTrait(p, s.trait, flags[0], x, y, r) : pea(p, x, y, r * 0.85, flags[0], flags[1]);
  // P ở cột trái
  txt(p, 'P', 70, 82, { size: 18, col: COL.ink });
  icon(dominant(s.mother), 70, 142, 34);
  txt(p, `♀ ${s.mother}`, 70, 196, { size: 18, col: COL.aText });
  txt(p, '×', 70, 232, { size: 26, col: COL.ink });
  icon(dominant(s.father), 70, 290, 34);
  txt(p, `♂ ${s.father}`, 70, 344, { size: 18, col: COL.bText });
  // bảng Punnett
  const sz = Math.min(two ? 82 : 130, 328 / rows.length, 330 / cols.length);
  const x0 = 352 - (sz * cols.length) / 2;
  const y0 = 258 - (sz * rows.length) / 2;
  const k = clamp01(s.t - 1);
  const last = Math.floor(k * rows.length * cols.length);
  punnett(p, {
    x: x0, y: y0, s: sz, rows: s.t > 0.5 || !s.started ? rows : rows.map(() => ''), cols: s.t > 0 || !s.started ? cols : cols.map(() => ''), k, size: 18,
    bg: (i, j) => (i * cols.length + j === last && k < 1 ? COL.mark : dominant(cells[i][j]).every(Boolean) ? '#F4F0FD' : '#FFFFFF'),
    draw: (i, j, cx, cy) => {
      icon(dominant(cells[i][j]), cx, cy - sz * 0.13, Math.min(34, sz * 0.27));
      txt(p, cells[i][j], cx, cy + sz * 0.33, { size: Math.min(20, sz * 0.2) });
    },
  });
  txt(p, 'giao tử ♂', x0 + (sz * cols.length) / 2, y0 - 42, { size: 14, col: COL.bText });
  // đếm kiểu hình
  const c = clamp01(s.t - 2);
  const total = rows.length * cols.length;
  if (s.t >= 1) {
    txt(p, s.t >= 2 ? 'Tỉ lệ kiểu hình' : 'Kiểu hình', 668, 92, { size: 16, col: COL.ink });
    s.classes.forEach((q, i) => {
      const y = 140 + i * 72;
      icon(q.flags, 578, y, 24);
      txt(p, q.name, 610, y - 12, { size: 15, align: 'left' });
      if (s.t >= 2) {
        p.noStroke();
        p.fill(COL.track);
        p.rect(610, y + 4, 110, 12, 4);
        p.fill(COL.ink);
        p.rect(610, y + 4, 110 * (q.n / total) * c, 12, 4);
        if (c >= 1) txt(p, `${q.n}/${total}`, 728, y + 10, { size: 15, align: 'left', col: COL.ink });
      }
    });
  }
  caption(p, !s.started ? 'Giao tử của mẹ ghép ngẫu nhiên với giao tử của bố' : s.t < 1 ? 'Viết các loại giao tử của bố và mẹ' : s.t < 2 ? 'Mỗi ô là một cách kết hợp hai giao tử' : 'Đếm số ô của từng kiểu hình');
  if (s.done) formulaLine(p, s.result, 466);
}

export interface TestCrossScene {
  trait: TraitId;
  D: number;
  R: number;
  /** 0..1 đời con xuất hiện, 1..2 suy ra giao tử */
  t: number;
  started: boolean;
  done: boolean;
  parent: string;
  result: string;
}

export function drawTestCross(p: p5, s: TestCrossScene) {
  drawPaper(p);
  drawTrait(p, s.trait, true, 270, 104, 38);
  drawTrait(p, s.trait, false, 530, 104, 38);
  txt(p, '×', 400, 104, { size: 32, col: COL.ink });
  txt(p, s.t >= 2 ? s.parent : 'A?', 190, 104, { size: 26, col: COL.aText });
  txt(p, 'aa', 610, 104, { size: 26, col: COL.bText });
  arrow(p, 400, 130, 400, 162, COL.ink, { weight: 3, head: 11 });
  const k = clamp01(s.t);
  const half = (n: number, x: number, w: number, dom: boolean) => {
    const { at, s: sz } = gridSpots(n, x, 178, w, 186);
    at.forEach(([a, b], i) => i < k * n && drawTrait(p, s.trait, dom, a, b, Math.min(24, sz * 0.42)));
  };
  half(s.D, s.R ? 40 : 130, s.R ? 340 : 540, true);
  if (s.R) half(s.R, 420, 340, false);
  if (s.t >= 1) {
    txt(p, `${s.D} cây nhận A`, s.R ? 210 : 400, 384, { size: 18, col: COL.aText });
    if (s.R) txt(p, `${s.R} cây nhận a từ cả hai`, 590, 384, { size: 18, col: COL.bText });
  }
  caption(p, !s.started ? 'Lai với cây mang tính trạng lặn (aa)' : s.t < 1 ? 'Theo dõi kiểu hình của đời con' : 'Kiểu hình của con cho biết giao tử của cây cần kiểm tra');
  if (s.done) formulaLine(p, s.result, 442);
}
