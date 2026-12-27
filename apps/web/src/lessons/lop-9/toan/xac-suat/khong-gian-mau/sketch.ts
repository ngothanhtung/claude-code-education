import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, formulaLine } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';
import { table, type Cell } from '@/lib/draw/math9';

export interface SampleScene {
  rows: readonly string[];
  cols: readonly string[];
  /** ô không xảy ra (rút hai lần cùng một thẻ) */
  excluded: (r: number, c: number) => boolean;
  rowName: string;
  colName: string;
  total: string;
  t: number;
  done: boolean;
}

export function drawSample(p: p5, s: SampleScene) {
  drawPaper(p);
  const n = s.rows.length * s.cols.length;
  const at = Math.floor(clamp01(s.t) * n + 1e-6);
  const colW = Math.min(110, 560 / s.cols.length);
  const rowH = Math.min(58, 290 / (s.rows.length + 1));
  const body = s.rows.map((r, i) => [
    { s: r, col: COL.aText } as Cell,
    ...s.cols.map((c, j): Cell => {
      if (s.excluded(i, j)) return { s: '×', col: COL.restText, bg: '#F6EBDD' };
      const k = i * s.cols.length + j;
      return k < at ? { s: `(${r}; ${c})`, bg: k === at - 1 && !s.done ? '#FFF3C4' : '#FFFFFF' } : { s: '' };
    }),
  ]);
  const y = 250 - ((s.rows.length + 1) * rowH) / 2;
  table(p, y, [colW, ...s.cols.map(() => colW)], rowH, [[{ s: '', col: COL.ink }, ...s.cols.map((c): Cell => ({ s: c, col: COL.bText, bg: '#EFECFB' }))], ...body], 18);
  txt(p, s.colName, 400, y - 18, { size: 16, col: COL.bText });
  txt(p, `Cột đầu: ${s.rowName}`, 400, y + (s.rows.length + 1) * rowH + 20, { size: 16, col: COL.aText });
  caption(p, s.done ? 'Bảng gồm tất cả các kết quả có thể' : 'Ghép lần lượt từng hàng với từng cột', 30);
  if (s.done) formulaLine(p, s.total, 462);
}
