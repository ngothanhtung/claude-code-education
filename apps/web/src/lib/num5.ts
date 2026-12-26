/**
 * Số theo cách viết của SGK Toán 5 (Kết nối tri thức): nhóm ba chữ số từ số có 4 chữ số (5 250; 4 000),
 * dấu phẩy thập phân, phân số viết bằng gạch ngang, đọc số bằng chữ.
 * Số thập phân trong đề được giữ ở dạng chuỗi chuẩn "3.25" và tính trên số nguyên để không có sai số 0,1 + 0,2.
 */
import { NS } from './tex';

/** Nhóm ba chữ số từ 4 chữ số trở lên và đổi dấu chấm thành dấu phẩy: "5250.5" → "5 250,5" */
export function viDec(value: string): string {
  const [int, frac] = value.split('.');
  const g = int.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  return frac ? `${g},${frac}` : g;
}

/** Bỏ sai số dấu phẩy động ở các tích, thương dùng trong bài lớp 5 */
export const clean = (x: number) => Math.round(x * 1e6) / 1e6;

/** 5250 → "5 250"; 0.035 → "0,035" (mặc định tối đa 6 chữ số thập phân, bỏ số 0 thừa) */
export const f5 = (x: number, d = 6) => viDec(String(Math.round(x * 10 ** d) / 10 ** d));

/** Như f5, viết bằng TeX */
export const N5 = (x: number, d = 6) => NS(f5(x, d));
/** Chuỗi chuẩn "3.50" → TeX "3{,}50" (giữ số 0 tận cùng) */
export const S5 = (value: string) => NS(viDec(value));

/** Phân số (gạch ngang) bằng TeX */
export const FR = (a: number | string, b: number | string) =>
  `\\frac{${typeof a === 'number' ? N5(a) : a}}{${typeof b === 'number' ? N5(b) : b}}`;

export const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
export const reduce = (a: number, b: number): [number, number] => {
  const g = gcd(a, b) || 1;
  return [a / g, b / g];
};

/** Số chữ số ở phần thập phân */
export const places = (value: string) => value.split('.')[1]?.length ?? 0;
/** "3.25" với d = 3 → 3250 (đổi ra số nguyên phần 10^d) */
export const scaled = (value: string, d: number) => {
  const [int, frac = ''] = value.split('.');
  return Number(int + frac.padEnd(d, '0').slice(0, d));
};
/** 325 với d = 2 → "3.25" (giữ đủ d chữ số) */
export function unscale(n: number, d: number): string {
  if (d === 0) return String(n);
  const s = String(n).padStart(d + 1, '0');
  return `${s.slice(0, -d)}.${s.slice(-d)}`;
}
/** Bỏ chữ số 0 tận cùng ở phần thập phân: "3.50" → "3.5" */
export const trimZeros = (value: string) => (value.includes('.') ? value.replace(/\.?0+$/, '') : value);

// ------------------------------------------------------------
// Đọc số
// ------------------------------------------------------------
const DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];

/** Đọc nhóm tối đa ba chữ số; `full`: đọc cả hàng trăm bằng 0 ("không trăm linh bảy") */
function readGroup(n: number, full: boolean): string {
  const h = Math.floor(n / 100);
  const t = Math.floor(n / 10) % 10;
  const u = n % 10;
  const out: string[] = [];
  if (h > 0 || full) out.push(DIGITS[h], 'trăm');
  if (t === 0) {
    if (u > 0) out.push(...(out.length ? ['linh'] : []), DIGITS[u]);
  } else {
    out.push(...(t === 1 ? ['mười'] : [DIGITS[t], 'mươi']));
    if (u === 1) out.push(t === 1 ? 'một' : 'mốt');
    else if (u === 5) out.push('lăm');
    else if (u > 0) out.push(DIGITS[u]);
  }
  return out.join(' ');
}

/** Đọc số tự nhiên bé hơn 1 triệu */
export function readInt(n: number): string {
  if (n === 0) return DIGITS[0];
  const k = Math.floor(n / 1000);
  const r = n % 1000;
  if (k === 0) return readGroup(r, false);
  return `${readGroup(k, false)} nghìn${r ? ` ${readGroup(r, true)}` : ''}`;
}

/** Đọc số thập phân có tối đa 3 chữ số thập phân: "2.035" → "hai phẩy không trăm ba mươi lăm" */
export function readDecimal(value: string): string {
  const [int, frac] = value.split('.');
  if (!frac) return readInt(Number(int));
  const n = Number(frac);
  let tail: string;
  if (frac.length === 3) tail = readGroup(n, true);
  else if (frac.length === 2 && frac[0] === '0') tail = `không ${DIGITS[Number(frac[1])]}`;
  else tail = readInt(n);
  return `${readInt(Number(int))} phẩy ${tail}`;
}

const DENOMINATOR: Record<number, string> = { 4: 'tư', 10: 'mười', 100: 'trăm', 1000: 'nghìn' };
/** Đọc phân số: 7/10 → "bảy phần mười" */
export const readFraction = (a: number, b: number) => `${readInt(a)} phần ${DENOMINATOR[b] ?? readInt(b)}`;

