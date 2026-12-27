import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01 } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';
import { table, type Cell } from '@/lib/draw/math9';

export interface TableScene {
  head: readonly string[];
  /** hàng đơn giá / nồng độ, hàng "tất cả" */
  rows: { name: string; a: string; b: string; total: string }[];
  /** giá trị tìm được của hai hàng cần tìm (thay cho biểu thức) */
  found: readonly { a: string; b: string }[];
  equations: readonly string[];
  colors?: never;
  /** phần của hai ẩn trên băng màu */
  share: number;
  names: readonly [string, string];
  /** 0..1 gọi ẩn, 1..2 viết biểu thức, 2..3 lập hệ và giải */
  t: number;
  done: boolean;
}

export function drawTable(p: p5, s: TableScene) {
  drawPaper(p);
  const on = '#FFF3C4';
  const cell = (r: number, k: 'a' | 'b'): Cell => {
    const row = s.rows[r];
    const col = k === 'a' ? COL.aText : COL.bText;
    if (r === 1) return { s: row[k], col };
    const at = r === 0 ? 0 : 1;
    const i = r === 0 ? 0 : 1;
    if (s.done) return { s: s.found[i][k], col, bg: '#E8F7F1' };
    return s.t > at + 0.15 ? { s: row[k], col, bg: s.t < at + 1 ? on : undefined } : { s: '?', col };
  };
  const total = (r: number): Cell => ({ s: s.rows[r].total, col: COL.ink });
  table(p, 72, [230, 160, 160, 160], 46, [s.head, ...s.rows.map((row, r) => [row.name, cell(r, 'a'), cell(r, 'b'), total(r)])], 18);

  // hệ phương trình đọc theo từng hàng của bảng
  if (s.t >= 2) {
    s.equations.forEach((e, i) => txt(p, e, 400, 292 + i * 34, { size: 23, col: i ? COL.bText : COL.aText }));
    p.noFill();
    p.stroke(COL.text);
    p.strokeWeight(2.5);
    p.textSize(23);
    p.textStyle(p.BOLD);
    const w = Math.max(...s.equations.map((e) => p.textWidth(e)));
    const x = 400 - w / 2 - 18;
    p.beginShape();
    p.vertex(x + 8, 276);
    p.quadraticVertex(x, 276, x, 290);
    p.quadraticVertex(x, 309, x - 8, 309);
    p.quadraticVertex(x, 309, x, 328);
    p.quadraticVertex(x, 342, x + 8, 342);
    p.endShape();
  }

  // băng chia theo tỉ lệ x : y
  const k = clamp01(s.t - 2);
  const [L, R, y] = [90, 710, 404];
  const cut = L + (R - L) * (k > 0 ? 0.5 + (s.share - 0.5) * k : 0.5);
  p.stroke(COL.a);
  p.strokeWeight(2);
  p.fill('#F4A9A6');
  p.rect(L, y - 20, cut - L, 40);
  p.stroke(COL.b);
  p.fill('#9FD9CF');
  p.rect(cut, y - 20, R - cut, 40);
  const name = (i: 0 | 1) => (s.done ? `${s.names[i]}: ${i ? s.found[0].b : s.found[0].a}` : i ? 'y' : 'x');
  p.textStyle(p.BOLD);
  p.textSize(18);
  ([[L, cut, 0], [cut, R, 1]] as const).forEach(([a, b, i]) => {
    const fits = p.textWidth(name(i)) < b - a - 8;
    txt(p, name(i), i ? (fits ? (a + b) / 2 : R) : fits ? (a + b) / 2 : L, fits ? y : y + 36, { size: 18, col: i ? COL.bText : COL.aText, align: fits ? 'center' : i ? 'right' : 'left' });
  });
  caption(p, s.t < 1 ? 'Chọn hai đại lượng chưa biết làm ẩn x và y' : s.t < 2 ? 'Biểu diễn các đại lượng còn lại theo x và y' : s.done ? 'Thay kết quả vào bảng để kiểm tra' : 'Mỗi hàng của bảng cho một phương trình');
}
