import { columnSum } from '@/lessons/lop-5/toan/phep-tinh-so-thap-phan/cong-tru-so-thap-phan/column';
import { divide } from '@/lessons/lop-5/toan/phep-tinh-so-thap-phan/chia-so-thap-phan/divide';
import { places, trimZeros, viDec } from './num5';

/** Một ô chữ số của phép tính đặt dọc; dấu phẩy đi kèm chữ số đứng trước nên không làm lệch cột */
export interface Cell { d: string; phay?: boolean; them?: boolean }
export type Row = (Cell | null)[];

/**
 * Lời giải "đặt tính rồi tính": hình đặt dọc và lời từng bước (thuần, không phụ thuộc React).
 * Cộng, trừ, nhân: `tren` là các số hạng (thừa số), `giua` là tích riêng, `duoi` là kết quả.
 * Chia: `tren` có số bị chia, `giua` là các số dư, `chia` là số chia và thương.
 */
export interface Worked {
  dau: '+' | '−' | '×' | ':';
  tren: Row[];
  giua: Row[];
  duoi: Row | null;
  chia?: { so: string; thuong: string };
  buoc: string[];
  ket: string;
}

const LINE = /^([a-d]\) )?([\d ]+(?:,\d+)?) ([+−×:]) ([\d ]+(?:,\d+)?) = ([\d ]+(?:,\d+)?)$/;
const std = (s: string) => s.replace(/ /g, '').replace(',', '.');

/** "3.20" → các ô; `n` = số ô, căn phải và chừa `right` ô trống ở cuối */
function cells(value: string, n: number, right = 0, added = 0): Row {
  const [int, frac = ''] = value.split('.');
  const s = int + frac;
  const row: Row = Array.from({ length: n - right - s.length }, () => null);
  [...s].forEach((d, i) => row.push({
    d,
    ...(frac && i === int.length - 1 ? { phay: true } : {}),
    ...(i >= s.length - added ? { them: true } : {}),
  }));
  for (let i = 0; i < right; i++) row.push(null);
  return row;
}

function addSub(a: string, b: string, plus: boolean): Omit<Worked, 'dau'> {
  const { cols, d, result } = columnSum(a, b, plus);
  const n = cols.length;
  const pad = (x: string) => (d > places(x) ? (x.includes('.') ? x : `${x}.`) + '0'.repeat(d - places(x)) : x);
  const buoc: string[] = [];
  for (const x of [a, b]) if (pad(x) !== x) buoc.push(`Viết ${viDec(x)} = ${viDec(pad(x))} để hai số có số chữ số ở phần thập phân như nhau.`);
  buoc.push(`${plus ? 'Cộng' : 'Trừ'} từ phải sang trái như ${plus ? 'cộng' : 'trừ'} số tự nhiên:`);
  // các chữ số 0 ở đầu kết quả thì không viết
  let top = n - 1;
  while (top > d && cols[top].out === 0) top--;
  cols.forEach((c, i) => buoc.push(`– ${i > top ? c.say.replace('viết 0', 'không viết') : c.say}`));
  buoc.push('Đặt dấu phẩy ở kết quả thẳng cột với các dấu phẩy ở trên.');
  const ket = trimZeros(result);
  if (ket !== result) buoc.push(`Bỏ chữ số 0 ở tận cùng phần thập phân: ${viDec(result)} = ${viDec(ket)}.`);
  return { tren: [cells(pad(a), n, 0, d - places(a)), cells(pad(b), n, 0, d - places(b))], giua: [], duoi: cells(result, n), buoc, ket };
}

function multiply(a: string, b: string): Omit<Worked, 'dau'> {
  const A = Number(a.replace('.', ''));
  const B = Number(b.replace('.', ''));
  const d = places(a) + places(b);
  const P = String(A * B).padStart(d + 1, '0');
  const tich = d ? `${P.slice(0, -d)}.${P.slice(-d)}` : P;
  const rieng = [...String(B)].reverse().flatMap((c, i) => (c === '0' ? [] : [{ c: Number(c), i, v: A * Number(c) }]));
  const n = Math.max(P.length, a.replace('.', '').length, b.replace('.', '').length);
  const V = (x: number) => viDec(String(x));
  const buoc = [`Tạm bỏ dấu phẩy, nhân như số tự nhiên: ${V(A)} × ${V(B)}.`];
  for (const r of rieng) {
    buoc.push(`– ${r.c} nhân ${V(A)} bằng ${V(r.v)}${r.i ? `, viết lùi sang trái ${r.i} cột` : ''}.`);
  }
  if (rieng.length > 1) buoc.push(`– Cộng các tích riêng được ${V(A * B)}.`);
  buoc.push(`Cả hai thừa số có ${d} chữ số ở phần thập phân nên dùng dấu phẩy tách ở tích ${d} chữ số từ phải sang trái: ${viDec(tich)}.`);
  const ket = trimZeros(tich);
  if (ket !== tich) buoc.push(`Bỏ chữ số 0 ở tận cùng phần thập phân: ${viDec(tich)} = ${viDec(ket)}.`);
  return {
    tren: [cells(a, n), cells(b, n)],
    giua: rieng.length > 1 ? rieng.map((r) => cells(String(r.v), n, r.i)) : [],
    duoi: cells(tich, n), buoc, ket,
  };
}

function division(a: string, b: string): Omit<Worked, 'dau'> {
  const { digits, ints, divisor, shift, steps, quotient } = divide(a, b);
  const n = Math.max(digits.length, steps[steps.length - 1].col + 1);
  const moved = digits.slice(0, ints) + (digits.length > ints ? `.${digits.slice(ints)}` : '');
  const buoc: string[] = [];
  if (shift) {
    buoc.push(`Số chia ${viDec(b)} có ${shift} chữ số ở phần thập phân. Chuyển dấu phẩy của ${viDec(a)} sang phải ${shift} chữ số và bỏ dấu phẩy ở ${viDec(b)}, được phép chia ${viDec(moved)} : ${divisor}.`);
  }
  steps.forEach((s, i) => {
    const lay = i === 0 ? `Lấy ${s.part} chia ${divisor}`
      : `${s.comma ? 'Viết dấu phẩy vào bên phải thương. ' : ''}${s.added ? 'Thêm 0' : `Hạ ${digits[s.col]}`}, được ${s.part}; ${s.part} chia ${divisor}`;
    const tru = s.q ? ` ${s.q} nhân ${divisor} bằng ${s.q * divisor}; ${s.part} trừ ${s.q * divisor} bằng ${s.rest}.` : '';
    buoc.push(`– ${lay} được ${s.q}, viết ${s.q}.${tru}`);
  });
  const giua = steps.map((s, i) => {
    const next = steps[i + 1];
    const text = `${s.rest}${next ? (next.added ? '0' : digits[next.col]) : ''}`;
    return cells(text, n, n - 1 - (next ? next.col : s.col));
  });
  const dividend: Row = [...cells(moved, digits.length), ...Array.from({ length: n - digits.length }, () => null)];
  return { tren: [dividend], giua, duoi: null, chia: { so: String(divisor), thuong: viDec(quotient) }, buoc, ket: trimZeros(quotient) };
}

/** Đọc một dòng lời giải "a) 136,4 + 67,85 = 204,25"; không phải dạng này thì trả về null */
export function datTinh(line: string): Worked | null {
  const m = LINE.exec(line);
  if (!m) return null;
  const [a, b] = [std(m[2]), std(m[4])];
  const dau = m[3] as Worked['dau'];
  return { dau, ...(dau === '×' ? multiply(a, b) : dau === ':' ? division(a, b) : addSub(a, b, dau === '+')) };
}
