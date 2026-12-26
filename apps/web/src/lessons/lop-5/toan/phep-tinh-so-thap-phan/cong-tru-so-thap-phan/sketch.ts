import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt, wrapText } from '@/lib/draw/primary';
import type { ColumnSum } from './column';

export interface ColumnScene extends ColumnSum {
  plus: boolean;
  /** số cột đã tính xong */
  t: number;
  done: boolean;
}

const HANG = ['phần mười', 'phần trăm', 'phần nghìn', 'phần chục nghìn'];
const NGUYEN = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn'];

export function drawColumns(p: p5, s: ColumnScene) {
  drawPaper(p);
  const { cols, d } = s;
  const n = cols.length;
  const step = s.done ? n : Math.floor(s.t + 1e-9);
  const cw = 50;
  const comma = d > 0 ? 18 : 0;
  const right = 400;
  // i đếm từ phải sang trái; các cột phần nguyên cách thêm chỗ cho dấu phẩy
  const cx = (i: number) => right - i * cw - (i >= d ? comma : 0);
  const yA = 128;
  const yB = 198;
  const yR = 290;

  if (!s.done && s.t > 0) {
    p.noStroke();
    p.fill('#E9E4FA');
    p.rect(cx(step) - cw / 2 + 2, 70, cw - 4, 256, 10);
  }
  cols.forEach((c, i) => {
    const faded = '#B4BCCF';
    if (c.a !== null) txt(p, String(c.a), cx(i), yA, { size: 44, col: c.aAdded ? faded : COL.aText });
    if (c.b !== null) txt(p, String(c.b), cx(i), yB, { size: 44, col: c.bAdded ? faded : COL.bText });
    if (i < step) {
      // chữ số 0 đứng đầu phần nguyên không viết
      const hidden = i > d && cols.slice(i).every((q) => q.out === 0);
      if (!hidden) txt(p, String(c.out), cx(i), yR, { size: 44, col: COL.ink });
      if (c.carryOut && i + 1 < n) txt(p, '1', cx(i + 1) + 16, 84, { size: 18, col: COL.restText });
    }
  });
  if (d > 0) {
    const x = right - d * cw + cw / 2 - comma / 2;
    txt(p, ',', x, yA + 6, { size: 44 });
    txt(p, ',', x, yB + 6, { size: 44 });
    if (step >= d) txt(p, ',', x, yR + 6, { size: 44, col: COL.ink });
  }
  const left = cx(n - 1) - 60;
  txt(p, s.plus ? '+' : '−', left + 6, (yA + yB) / 2, { size: 38 });
  p.stroke(COL.text);
  p.strokeWeight(3);
  p.line(left - 6, 242, right + cw / 2, 242);

  // lời tính của cột đang xét
  p.noStroke();
  p.fill('#F4F6FB');
  p.rect(480, 90, 280, 220, 12);
  if (s.t === 0) {
    wrapText(p, 'Viết số này dưới số kia sao cho các chữ số cùng hàng và dấu phẩy thẳng cột với nhau.', 500, 124, 240, { size: 18, bold: false, align: 'left' });
  } else {
    const i = Math.min(step, n - 1);
    const c = cols[i];
    txt(p, `Cột ${i < d ? HANG[d - 1 - i] : NGUYEN[i - d]}`, 500, 122, { size: 18, col: COL.ink, align: 'left' });
    wrapText(p, c.say, 500, 160, 240, { size: 20, align: 'left' });
  }
  caption(p, s.t === 0 ? 'Đặt tính' : s.done ? 'Viết dấu phẩy ở kết quả thẳng cột với các dấu phẩy ở trên' : 'Tính từ phải sang trái như với số tự nhiên');
  if (d > 0 && cols.some((c) => c.aAdded || c.bAdded)) {
    txt(p, 'Chữ số 0 màu nhạt là chữ số viết thêm cho đủ hàng', 400, 400, { size: 16, col: COL.muted, bold: false });
  }
}
