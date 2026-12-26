import { places, scaled, unscale } from '@/lib/num5';

/** Một cột của phép tính đặt dọc, thứ tự tính từ phải sang trái */
export interface Column {
  /** chữ số của hai số ở cột này; null = ô trống phía trước */
  a: number | null;
  b: number | null;
  /** chữ số 0 được viết thêm ở cuối phần thập phân */
  aAdded: boolean;
  bAdded: boolean;
  /** nhớ từ cột bên phải và nhớ sang cột bên trái */
  carryIn: number;
  carryOut: number;
  out: number;
  say: string;
}

export interface ColumnSum {
  /** xếp từ phải sang trái */
  cols: Column[];
  /** số chữ số thập phân của phép tính */
  d: number;
  result: string;
}

/** Đặt tính cộng hoặc trừ (a ≥ b khi trừ) */
export function columnSum(a: string, b: string, plus: boolean): ColumnSum {
  const d = Math.max(places(a), places(b));
  const A = scaled(a, d);
  const B = scaled(b, d);
  const R = plus ? A + B : A - B;
  const n = Math.max(String(A).length, String(B).length, String(R).length, d + 1);
  const digit = (x: number, i: number) => Math.floor(x / 10 ** i) % 10;
  const has = (x: string, i: number) => i < d || i - d < x.split('.')[0].length;
  const cols: Column[] = [];
  let carry = 0;
  for (let i = 0; i < n; i++) {
    const x = has(a, i) ? digit(A, i) : null;
    const y = has(b, i) ? digit(B, i) : null;
    const u = x ?? 0;
    const v = y ?? 0;
    const carryIn = carry;
    let out: number;
    let say: string;
    if (plus) {
      const s = u + v + carryIn;
      out = s % 10;
      carry = s >= 10 ? 1 : 0;
      const note = carryIn ? ', thêm 1' : '';
      if (x === null && y === null) say = `Viết ${out} nhớ được chuyển sang.`;
      else if (x === null || y === null) say = carryIn ? `Hạ ${u + v}, thêm 1 bằng ${s}, viết ${out}${carry ? ', nhớ 1' : ''}.` : `Hạ ${out}, viết ${out}.`;
      else say = `${u} cộng ${v} bằng ${u + v}${note}${note ? ` bằng ${s}` : ''}, viết ${out}${carry ? ', nhớ 1' : ''}.`;
    } else {
      const need = v + carryIn;
      const borrow = u < need;
      out = (borrow ? u + 10 : u) - need;
      carry = borrow ? 1 : 0;
      const pre = carryIn && y !== null ? `${v} thêm 1 bằng ${need}; ` : '';
      const top = borrow ? `${u + 10}` : `${u}`;
      if (y === null && !carryIn) say = `Hạ ${out}, viết ${out}.`;
      else say = `${pre}${top} trừ ${need} bằng ${out}, viết ${out}${borrow ? ', nhớ 1' : ''}.`;
    }
    cols.push({ a: x, b: y, aAdded: i < d - places(a), bAdded: i < d - places(b), carryIn, carryOut: carry, out, say });
  }
  return { cols, d, result: unscale(R, d) };
}
