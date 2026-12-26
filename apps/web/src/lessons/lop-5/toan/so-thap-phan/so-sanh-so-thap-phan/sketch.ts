import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { arrowHead, caption } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { TONE, numberLine, txt } from '@/lib/draw/primary';
import { scaled, unscale, viDec } from '@/lib/num5';

export interface CompareInfo {
  /** số chữ số phần nguyên và phần thập phân của bảng */
  ints: number;
  fracs: number;
  /** bước quyết định: 0 = phần nguyên, 1 = phần mười…; null = hai số bằng nhau */
  at: number | null;
  sign: '>' | '<' | '=';
}

export interface CompareScene extends CompareInfo {
  a: string;
  b: string;
  t: number;
  total: number;
  done: boolean;
}

const STEP = ['phần nguyên', 'hàng phần mười', 'hàng phần trăm', 'hàng phần nghìn', 'hàng phần chục nghìn'];

/** Khoảng trên tia số chứa cả hai số, chia 10 phần: phóng to đúng hàng có chữ số khác nhau */
function windowOf(s: CompareScene) {
  const d = s.fracs;
  const A = scaled(s.a, d);
  const B = scaled(s.b, d);
  const step = s.at === null || s.at === 0 ? 0 : s.at - 1;
  const unit = 10 ** (d - step);
  const lo = Math.floor(Math.min(A, B) / unit);
  const hi = Math.max(Math.ceil(Math.max(A, B) / unit), lo + 1);
  return { d, A, B, lo: lo * unit, hi: hi * unit };
}

export function drawCompare(p: p5, s: CompareScene) {
  drawPaper(p);
  const cols = s.ints + s.fracs;
  const cw = 52;
  const x0 = 430 - (cols * cw + 20) / 2;
  const cx = (c: number) => x0 + c * cw + (c >= s.ints ? 20 : 0) + cw / 2;
  const last = s.at ?? s.fracs;
  const step = s.t === 0 ? -1 : Math.min(Math.floor(s.t + 1e-9), last);

  // cột đang so sánh
  if (step >= 0) {
    const from = step === 0 ? 0 : s.ints + step - 1;
    const to = step === 0 ? s.ints - 1 : from;
    const decided = s.at === step;
    p.noStroke();
    p.fill(decided ? '#FFE99A' : '#E9E4FA');
    p.rect(cx(from) - cw / 2 + 2, 70, cx(to) - cx(from) + cw - 4, 152, 10);
  }

  ([['a', s.a, 108], ['b', s.b, 184]] as const).forEach(([tone, value, y]) => {
    const [int, frac = ''] = value.split('.');
    txt(p, tone === 'a' ? 'Số thứ nhất' : 'Số thứ hai', x0 - 22, y, { size: 16, align: 'right', col: TONE[tone].text });
    for (let i = 0; i < int.length; i++) txt(p, int[i], cx(s.ints - int.length + i), y, { size: 42, col: TONE[tone].text });
    if (s.fracs > 0) txt(p, ',', x0 + s.ints * cw + 10, y + 4, { size: 42 });
    for (let i = 0; i < s.fracs; i++) {
      const added = i >= frac.length;
      txt(p, added ? '0' : frac[i], cx(s.ints + i), y, { size: 42, col: added ? '#B4BCCF' : TONE[tone].text });
    }
  });

  if (step < 0) caption(p, 'Viết hai số sao cho dấu phẩy thẳng cột với nhau');
  else if (s.done) caption(p, `${viDec(s.a)} ${s.sign} ${viDec(s.b)}`);
  else if (s.at === step) caption(p, `So sánh ${STEP[step]}: hai chữ số khác nhau`.replace('hai chữ số', step === 0 ? 'hai số' : 'hai chữ số'));
  else caption(p, `So sánh ${STEP[step]}: bằng nhau, xét hàng tiếp theo`);

  // tia số: chỉ hiện khi đã so sánh xong
  const win = windowOf(s);
  const X0 = 90;
  const X1 = 700;
  const y = 360;
  const n = win.hi - win.lo;
  const whole = s.at === 0;
  const parts = whole ? Math.min(n / 10 ** win.d, 20) : 10;
  const inner = whole && parts === 1 ? 10 : parts;
  numberLine(p, X0, X1, y, inner, (i) => {
    const edge = i === 0 || i === inner;
    if (!edge && !(whole && parts > 1 && parts <= 12)) return null;
    const v = win.lo + (n * i) / inner;
    return Number.isInteger(v) ? viDec(trim(unscale(v, win.d))) : null;
  }, whole && parts > 1 ? 1 : 10);
  if (s.t >= s.total - 1 || s.done) {
    const pos = (v: number) => X0 + ((X1 - X0) * (v - win.lo)) / n;
    const mark = (v: number, tone: 'a' | 'b', up: boolean, label: string) => {
      const x = pos(v);
      arrowHead(p, x, up ? y - 13 : y + 44, up ? Math.PI / 2 : -Math.PI / 2, TONE[tone].line, 14);
      txt(p, label, x, up ? y - 42 : y + 74, { size: 22, col: TONE[tone].text });
    };
    mark(win.A, 'a', true, viDec(s.a));
    mark(win.B, 'b', false, viDec(s.b));
  }
  txt(p, 'Trên tia số, số đứng bên phải lớn hơn số đứng bên trái', 400, 474, { size: 16, col: COL.muted, bold: false });
}

const trim = (v: string) => (v.includes('.') ? v.replace(/\.?0+$/, '') : v);
