import { places } from '@/lib/num5';

/** Một lượt chia: lấy (hạ) một chữ số rồi viết một chữ số vào thương */
export interface DivStep {
  /** cột (chỉ số chữ số của số bị chia) của chữ số cuối cùng được lấy */
  col: number;
  /** số đem chia ở lượt này, chữ số thương và số dư */
  part: number;
  q: number;
  rest: number;
  /** viết dấu phẩy vào thương trước chữ số này */
  comma: boolean;
  /** chữ số 0 viết thêm vào bên phải số bị chia */
  added: boolean;
}

export interface Division {
  /** số bị chia và số chia sau khi chuyển dấu phẩy: chữ số và số chữ số phần nguyên */
  digits: string;
  ints: number;
  divisor: number;
  /** số chữ số đã chuyển dấu phẩy */
  shift: number;
  steps: DivStep[];
  quotient: string;
  exact: boolean;
}

/** Số chữ số thập phân tối đa của thương; chia chưa hết thì chỉ lấy đến 2 chữ số */
const MAX = 3;
const CUT = 2;

export function divide(a: string, b: string): Division {
  const shift = places(b);
  const divisor = Number(b.replace('.', ''));
  const [ai, af = ''] = a.split('.');
  const frac = af.padEnd(shift, '0');
  const whole = (ai + frac.slice(0, shift)).replace(/^0+(?=\d)/, '');
  const digits = whole + frac.slice(shift);
  const ints = whole.length;

  // lượt đầu: lấy đủ chữ số để chia được, nhưng không vượt quá phần nguyên
  let col = 0;
  while (col < ints - 1 && Number(digits.slice(0, col + 1)) < divisor) col++;
  const steps: DivStep[] = [];
  let part = Number(digits.slice(0, col + 1));
  for (;;) {
    const q = Math.floor(part / divisor);
    const rest = part - q * divisor;
    steps.push({ col, part, q, rest, comma: col === ints, added: col >= digits.length });
    const more = col + 1 < digits.length;
    const decimals = Math.max(col - ints + 1, 0);
    if (!more && (rest === 0 || decimals >= MAX)) break;
    col++;
    part = rest * 10 + (more ? Number(digits[col]) : 0);
  }
  const exact = steps[steps.length - 1].rest === 0;
  if (!exact) while (steps[steps.length - 1].col - ints + 1 > CUT) steps.pop();
  const quotient = steps.map((s) => (s.comma ? '.' : '') + s.q).join('');
  return { digits, ints, divisor, shift, steps, quotient, exact };
}
