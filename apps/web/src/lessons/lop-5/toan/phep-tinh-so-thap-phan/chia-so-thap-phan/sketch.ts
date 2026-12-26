import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt, wrapText } from '@/lib/draw/primary';
import { viDec } from '@/lib/num5';
import type { Division } from './divide';

export interface DivisionScene extends Division {
  a: string;
  b: string;
  /** 0..1 chuyển dấu phẩy (nếu số chia là số thập phân), sau đó mỗi lượt chia một nhịp */
  t: number;
  done: boolean;
}

export function drawDivision(p: p5, s: DivisionScene) {
  drawPaper(p);
  const { digits, ints, steps, shift } = s;
  const lead = shift > 0 ? 1 : 0;
  const now = s.done ? steps.length : Math.floor(s.t - lead + 1e-9); // lượt đang làm
  const last = steps[steps.length - 1].col;
  const n = Math.max(digits.length, last + 1);
  const cw = 36;
  const gap = digits.length > ints || last >= ints ? 12 : 0;
  const x0 = 80;
  const cx = (c: number) => x0 + c * cw + (c >= ints ? gap : 0) + cw / 2;
  const bar = x0 + n * cw + gap + 18;
  const y0 = 128;
  const rowH = 38;

  // hàng đầu: số bị chia và số chia
  for (let c = 0; c < n; c++) {
    const added = c >= digits.length;
    if (added && !steps.slice(0, Math.max(now + 1, 0)).some((q) => q.col >= c)) continue;
    txt(p, added ? '0' : digits[c], cx(c), y0, { size: 34, col: added ? '#B4BCCF' : COL.aText });
  }
  if (digits.length > ints) txt(p, ',', cx(ints) - cw / 2 - gap / 2, y0 + 5, { size: 34 });
  txt(p, String(s.divisor), bar + 16, y0, { size: 34, col: COL.bText, align: 'left' });
  p.stroke(COL.text);
  p.strokeWeight(3);
  p.line(bar, y0 - 24, bar, y0 + 78);
  p.line(bar, y0 + 24, bar + 170, y0 + 24);

  // thương
  let q = '';
  steps.forEach((st, i) => {
    if (i < now) q += (st.comma ? ',' : '') + st.q;
  });
  txt(p, q || (now >= 0 && s.t > 0 ? '' : '?'), bar + 16, y0 + 54, { size: 34, col: COL.ink, align: 'left' });

  // số dư của từng lượt và chữ số vừa hạ xuống
  steps.forEach((st, i) => {
    if (i >= now) return;
    const y = y0 + (i + 1) * rowH;
    const next = steps[i + 1];
    const rest = String(st.rest).split('');
    rest.forEach((ch, j) => txt(p, ch, cx(st.col - rest.length + 1 + j), y, { size: 30, col: COL.text }));
    if (next && i + 1 <= now) txt(p, next.added ? '0' : digits[next.col], cx(next.col), y, { size: 30, col: next.added ? '#8A94AD' : COL.aText });
  });

  // khung lời giảng
  p.noStroke();
  p.fill('#F4F6FB');
  p.rect(500, 86, 270, 310, 12);
  const say = (lines: string[]) => {
    let y = 116;
    for (const line of lines) y = wrapText(p, line, 518, y, 236, { size: 17, bold: false, align: 'left' }) + 6;
  };
  if (s.t === 0) say([shift > 0 ? 'Số chia là số thập phân: cần chuyển dấu phẩy để số chia thành số tự nhiên.' : 'Chia lần lượt từ trái sang phải như chia số tự nhiên.']);
  else if (now < 0 || (s.t < lead)) say([`Phần thập phân của số chia có ${shift} chữ số.`, `Chuyển dấu phẩy ở cả hai số sang bên phải ${shift} chữ số.`]);
  else if (now < steps.length) {
    const st = steps[now];
    const lines: string[] = [];
    if (st.comma) lines.push('Viết dấu phẩy vào bên phải thương.');
    if (st.added) lines.push('Viết thêm chữ số 0 vào bên phải số dư để chia tiếp.');
    else if (now > 0) lines.push(`Hạ ${digits[st.col]}, được ${st.part}.`);
    lines.push(`${st.part} chia ${s.divisor} được ${st.q}, viết ${st.q}.`, `${st.q} nhân ${s.divisor} bằng ${st.q * s.divisor}; ${st.part} trừ ${st.q * s.divisor} bằng ${st.rest}, viết ${st.rest}.`);
    say(lines);
  } else say([s.exact ? 'Số dư là 0: phép chia hết.' : 'Phép chia còn dư. Chỉ lấy đến hai chữ số ở phần thập phân của thương.']);

  caption(p, s.t === 0 ? 'Đặt tính rồi tính' : s.done ? `${viDec(s.a)} : ${viDec(s.b)} ${s.exact ? '=' : '≈'} ${viDec(s.quotient)}` : now < 0 || s.t < lead ? `${viDec(s.a)} : ${viDec(s.b)} đổi thành ${viDec(toText(digits, ints))} : ${s.divisor}` : `Lượt chia thứ ${Math.min(now + 1, steps.length)}`);
}

const toText = (digits: string, ints: number) => (digits.length > ints ? `${digits.slice(0, ints)}.${digits.slice(ints)}` : digits);
