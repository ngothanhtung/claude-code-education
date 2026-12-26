import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01 } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { gridRect, txt } from '@/lib/draw/primary';

export interface DecimalScene {
  int: number;
  /** các chữ số phần thập phân, ví dụ "035" */
  digits: string;
  read: string;
  /** 0..1 phần nguyên, 1..2 phần mười, 2..3 phần trăm, 3..4 phần nghìn */
  t: number;
  done: boolean;
}

const HEADS = ['Hàng đơn vị', 'Hàng phần mười', 'Hàng phần trăm', 'Hàng phần nghìn'];
const PART = ['phần mười (1 cột)', 'phần trăm (1 ô)', 'phần nghìn (một phần mười của 1 ô)'];

export function drawDecimal(p: p5, s: DecimalScene) {
  drawPaper(p);
  const d = s.digits.split('').map(Number);
  const stage = s.done ? d.length + 1 : Math.floor(s.t + 1e-9);
  const part = s.t - Math.floor(s.t + 1e-9);

  // các hình vuông 10 × 10: hình kín là phần nguyên, hình cuối là phần thập phân (đếm theo phần trăm)
  const size = 150;
  const gap = 18;
  const x0 = 400 - ((s.int + 1) * size + s.int * gap) / 2;
  const y0 = 66;
  for (let i = 0; i < s.int; i++) {
    const k = clamp01(s.t * s.int - i);
    gridRect(p, x0 + i * (size + gap), y0, size, size, 10, 10, Math.floor(100 * k), { tone: 'ink' });
  }
  let cells = 0;
  d.forEach((digit, i) => {
    const k = clamp01(s.t - 1 - i);
    const each = 10 ** (1 - i); // số ô ứng với 1 đơn vị của hàng này
    cells += Math.floor(digit * k + 1e-9) * each;
  });
  gridRect(p, x0 + s.int * (size + gap), y0, size, size, 10, 10, cells, { tone: 'a' });

  // bảng hàng
  const cw = 150;
  const n = d.length + 1;
  const tx = 400 - (n * cw) / 2;
  const ty = 252;
  for (let i = 0; i < n; i++) {
    const x = tx + i * cw;
    const now = !s.done && s.t > 0 && stage === i;
    p.stroke('#B9C4DA');
    p.strokeWeight(1.5);
    p.fill(now ? '#FBE1E0' : '#F4F6FB');
    p.rect(x, ty, cw, 36);
    p.fill(255);
    p.rect(x, ty + 36, cw, 68);
    txt(p, HEADS[i], x + cw / 2, ty + 18, { size: 15, col: now ? COL.aText : COL.text });
    const known = stage > i;
    const value = i === 0 ? s.int : d[i - 1];
    if (known || now) {
      const shown = known ? value : Math.floor(value * part + 1e-9);
      txt(p, String(shown), x + cw / 2, ty + 70, { size: 40, col: i === 0 ? COL.ink : COL.aText });
    }
  }
  txt(p, ',', tx + cw, ty + 74, { size: 44, col: COL.text });

  if (s.t === 0) caption(p, 'Mỗi hình vuông là 1 đơn vị, chia thành 100 ô bằng nhau');
  else if (s.done) caption(p, 'Đã tô đủ, đọc từ hàng cao đến hàng thấp');
  else if (stage === 0) caption(p, s.int === 0 ? 'Không có hình vuông nào tô kín: phần nguyên là 0' : 'Tô kín các hình vuông: phần nguyên');
  else caption(p, `Tô tiếp ${d[stage - 1]} ${PART[stage - 1]}`);

  txt(p, s.done ? `Đọc là: ${s.read}` : 'Đọc là: ?', 400, 416, { size: 22 });
  txt(p, 'Dấu phẩy phân cách phần nguyên và phần thập phân', 400, 456, { size: 16, col: COL.muted, bold: false });
}
