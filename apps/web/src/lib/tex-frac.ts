/**
 * Cấp 2 viết phép chia bằng gạch phân số; cấp 1 dùng dấu ":".
 * Bài giải cấp 2 vẫn viết `\chia` như cấp 1, fracify() đổi lúc hiển thị:
 *
 *   a \times b \chia c          → \frac{a \times b}{c}
 *   OA \times OF \chia (OA + OF) → \frac{OA \times OF}{OA + OF}
 *   \sin i \chia \sin r          → \frac{\sin i}{\sin r}
 *
 * Tử số = cả tích (các thừa số nối bằng \times hoặc viết liền) đứng trước \chia,
 * dừng ở =, +, -, \approx, \Rightarrow, \quad, dấu phẩy…; mẫu số = MỘT thừa số
 * ngay sau \chia (số, ký hiệu kèm chỉ số/mũ, hoặc cả cặp ngoặc – ngoặc được bỏ).
 * Đúng thứ tự tính "nhân chia từ trái sang phải": a × b : c = (a × b) : c.
 * Bài cấp 1 dùng macro \chiaTH (luôn là dấu ":").
 */

type Kind = 'atom' | 'paren' | 'ws' | 'op' | 'times' | 'chia';
interface Atom { kind: Kind; s: string; inner?: string }

/** Lệnh đứng một mình như toán tử/khoảng cách: chặn tử số */
const OPS = new Set([
  '\\approx', '\\Rightarrow', '\\Leftrightarrow', '\\rightarrow', '\\to', '\\quad', '\\qquad',
  '\\ge', '\\le', '\\geq', '\\leq', '\\ne', '\\neq', '\\backsim', '\\sim', '\\pm', '\\cdot',
  '\\,', '\\;', '\\:', '\\!', '\\displaystyle', '\\textstyle', '\\xrightarrow', '\\xrightleftharpoons', '\\text', '\\land',
]);
const FUNCS = new Set(['\\sin', '\\cos', '\\tan', '\\cot', '\\log', '\\ln']);
const OP_CHARS = new Set(['=', '+', '-', '<', '>', ',', ';', ':', '|', '&']);

const isLetter = (c: string | undefined) => !!c && /[a-zA-Z]/.test(c);
const isDigit = (t: string | undefined) => !!t && /^[0-9]$/.test(t);

function tokenize(s: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '\\') {
      let j = i + 1;
      if (isLetter(s[j])) while (isLetter(s[j])) j++;
      else j++;
      out.push(s.slice(i, j));
      i = j;
    } else if (c === '{') {
      let depth = 0;
      let j = i;
      for (; j < s.length; j++) {
        if (s[j] === '\\') { j++; continue; }
        if (s[j] === '{') depth++;
        else if (s[j] === '}' && --depth === 0) break;
      }
      out.push(`{${fracify(s.slice(i + 1, j))}}`);
      i = j + 1;
    } else if (/\s/.test(c)) {
      while (i < s.length && /\s/.test(s[i])) i++;
      out.push(' ');
    } else {
      out.push(c);
      i++;
    }
  }
  return out;
}

const isGroup = (t: string | undefined) => !!t && t.startsWith('{');

function parse(toks: string[]): Atom[] {
  const atoms: Atom[] = [];
  let i = 0;

  /** one base atom starting at i (no postfix) */
  const base = (): Atom => {
    const t = toks[i];
    if (t === ' ') { i++; return { kind: 'ws', s: ' ' }; }
    if (t === '(') {
      let depth = 0;
      let j = i;
      for (; j < toks.length; j++) {
        if (toks[j] === '(') depth++;
        else if (toks[j] === ')' && --depth === 0) break;
      }
      const inner = convert(parse(toks.slice(i + 1, j)));
      i = j + 1;
      return { kind: 'paren', s: `(${inner})`, inner };
    }
    if (isDigit(t)) {
      let s = '';
      while (i < toks.length) {
        if (isDigit(toks[i])) s += toks[i++];
        else if ((toks[i] === '{,}' || toks[i] === '\\,' || toks[i] === '.') && isDigit(toks[i + 1])) s += toks[i++];
        else break;
      }
      return { kind: 'atom', s };
    }
    if (t === '\\chia') { i++; return { kind: 'chia', s: t }; }
    if (t === '\\times') { i++; return { kind: 'times', s: t }; }
    if (OPS.has(t) && t !== '\\text') {
      i++;
      let s = t;
      while (isGroup(toks[i])) s += toks[i++]; // \xrightarrow{…}
      return { kind: 'op', s };
    }
    if (OP_CHARS.has(t)) { i++; return { kind: 'op', s: t }; }
    if (FUNCS.has(t)) {
      i++;
      let s = t;
      while (toks[i] === ' ') i++;
      if (i < toks.length) s += ' ' + withPostfix().s;
      return { kind: 'atom', s };
    }
    i++;
    let s = t;
    if (t.startsWith('\\') && isLetter(t[1])) while (isGroup(toks[i])) s += toks[i++]; // \text{…}, \frac{…}{…}
    return { kind: 'atom', s };
  };

  const withPostfix = (): Atom => {
    const a = base();
    if (a.kind !== 'atom' && a.kind !== 'paren') return a;
    let s = a.s;
    for (;;) {
      if (toks[i] === "'") s += toks[i++];
      else if ((toks[i] === '^' || toks[i] === '_') && i + 1 < toks.length) {
        s += toks[i++];
        s += base().s;
      } else break;
    }
    return s === a.s ? a : { kind: 'atom', s };
  };

  while (i < toks.length) atoms.push(withPostfix());
  return atoms;
}

const join = (atoms: Atom[]) => atoms.map((a) => a.s).join('');

function convert(atoms: Atom[]): string {
  const list = [...atoms];
  for (let k = 0; k < list.length; k++) {
    if (list[k].kind !== 'chia') continue;

    // tử số: lùi về trái qua các thừa số và \times
    let end = k - 1;
    while (end >= 0 && list[end].kind === 'ws') end--;
    let start = end;
    while (start - 1 >= 0 && ['atom', 'paren', 'ws', 'times'].includes(list[start - 1].kind)) start--;
    while (start <= end && (list[start].kind === 'ws' || list[start].kind === 'times')) start++;

    // mẫu số: một thừa số ngay sau \chia
    let b = k + 1;
    while (b < list.length && list[b].kind === 'ws') b++;
    const den = list[b];
    if (start > end || !den || (den.kind !== 'atom' && den.kind !== 'paren')) continue;

    const numAtoms = list.slice(start, end + 1);
    const num = numAtoms.length === 1 && numAtoms[0].kind === 'paren' ? numAtoms[0].inner! : join(numAtoms);
    let denS = den.kind === 'paren' ? den.inner! : den.s;
    // tên điểm/đoạn viết liền (AB, OA', OF') là một mẫu số
    if (den.kind === 'atom' && /^[A-Za-z]/.test(den.s)) {
      while (list[b + 1]?.kind === 'atom' && /^[A-Za-z]/.test(list[b + 1].s)) denS += list[++b].s;
    }
    list.splice(start, b - start + 1, { kind: 'atom', s: `\\frac{${num}}{${denS}}` });
    k = start;
  }
  return join(list);
}

export function fracify(tex: string): string {
  if (!/\\chia(?![a-zA-Z])/.test(tex)) return tex;
  return convert(parse(tokenize(tex)));
}
