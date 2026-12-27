import { N } from './tex';

/**
 * Đại số cho Toán 9: phân số tối giản, đa thức viết gọn, căn thức rút gọn.
 * Các hàm trả về LaTeX; `uni()` đổi sang chữ thường để ghi trên canvas.
 */

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** Số hữu tỉ tối giản, mẫu dương */
export interface Q {
  n: number;
  d: number;
}
export function q(n: number, d = 1): Q {
  const g = gcd(n, d) || 1;
  const s = d < 0 ? -1 : 1;
  return { n: (s * n) / g + 0, d: (s * d) / g };
}
export const qVal = (x: Q) => x.n / x.d;
export const qTex = ({ n, d }: Q) => (d === 1 ? N(n) : `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`);
export const qUni = ({ n, d }: Q) => uni(d === 1 ? N(n) : `${n}/${d}`);

/** LaTeX đơn giản → chữ thường trên canvas: dấu trừ dài, dấu phẩy thập phân */
export const uni = (s: string) => s.replace(/-/g, '−').replace(/\{,\}/g, ',').replace(/\\,/g, ' ').replace(/\^2/g, '²');

/** Đặt số âm trong ngoặc: (-3) */
export const par = (s: string | number) => {
  const x = typeof s === 'number' ? N(s) : s;
  return x.startsWith('-') ? `(${x})` : x;
};

/** Tổng đại số viết gọn: sum([[2, 'x'], [-1, 'y'], [5, '']]) → "2x - y + 5" */
export function sum(terms: readonly (readonly [number, string])[]): string {
  let out = '';
  for (const [c, sym] of terms) {
    if (c === 0) continue;
    const k = Math.abs(c);
    const body = sym && k === 1 ? sym : `${N(k, 3)}${sym}`;
    out += out ? (c < 0 ? ` - ${body}` : ` + ${body}`) : c < 0 ? `-${body}` : body;
  }
  return out || '0';
}
export const lin = (a: number, b: number, x = 'x') => sum([[a, x], [b, '']]);
export const quad = (a: number, b: number, c: number) => sum([[a, 'x^2'], [b, 'x'], [c, '']]);

/** Số nhân với nhị thức: 3(x - 2), -(x + 1), 4x */
export function times(k: number, a: number, b: number): string {
  if (b === 0) return sum([[k * a, 'x']]);
  const inner = lin(a, b);
  return k === 1 ? inner : `${k === -1 ? '-' : N(k)}(${inner})`;
}

/** Thay số vào biểu thức bậc nhất: subs([[2, 3], [-5, -1]]) → "2 \times 3 - 5 \times (-1)" */
export function subs(terms: readonly (readonly [number, number])[]): string {
  return terms
    .map(([c, v], i) => {
      const k = Math.abs(c);
      const body = k === 1 ? (i === 0 && c > 0 ? N(v) : par(v)) : `${N(k)} \\times ${par(v)}`;
      return i === 0 ? (c < 0 ? `-${body}` : body) : c < 0 ? `- ${body}` : `+ ${body}`;
    })
    .join(' ');
}

/** √n = k√m với m không còn thừa số chính phương */
export function surd(n: number): { k: number; m: number } {
  let k = 1;
  let m = n;
  for (let i = 2; i * i <= m; i++) while (m % (i * i) === 0) { m /= i * i; k *= i; }
  return { k, m };
}
export const surdTex = (k: number, m: number) => (k === 0 || m === 0 ? '0' : m === 1 ? N(k) : `${k === 1 ? '' : k === -1 ? '-' : N(k)}\\sqrt{${m}}`);
export const isSquare = (n: number) => n >= 0 && Number.isInteger(Math.sqrt(n));

/** Hai nghiệm của ax² + bx + c = 0 (a > 0), nghiệm lớn trước; null khi vô nghiệm */
export function roots(a: number, b: number, c: number) {
  const delta = b * b - 4 * a * c;
  if (delta < 0) return null;
  const vals = [(-b + Math.sqrt(delta)) / (2 * a), (-b - Math.sqrt(delta)) / (2 * a)] as const;
  const { k, m } = surd(delta);
  if (delta === 0 || m === 1) {
    const s = Math.round(Math.sqrt(delta));
    return { delta, vals, exact: true, tex: [qTex(q(-b + s, 2 * a)), qTex(q(-b - s, 2 * a))] as const };
  }
  const g = gcd(gcd(b, k), 2 * a);
  const den = (2 * a) / g;
  const one = (sign: 1 | -1) => {
    const root = surdTex(k / g, m);
    const top = b === 0 ? `${sign < 0 ? '-' : ''}${root}` : `${N(-b / g)} ${sign < 0 ? '-' : '+'} ${root}`;
    return den === 1 ? top : `\\frac{${top}}{${den}}`;
  };
  return { delta, vals, exact: false, tex: [one(1), one(-1)] as const };
}
