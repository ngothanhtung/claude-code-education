import type p5 from 'p5';
import { COL } from './colors';
import { clamp01 } from './geometry';

/**
 * Hình vẽ dùng chung cho Toán 5: phân số trên canvas, hình chia ô, hình tròn chia phần, tia số, sơ đồ đoạn thẳng.
 */

export const TONE = {
  a: { fill: '#F4A9A6', line: COL.a, text: COL.aText },
  b: { fill: '#9FD9CF', line: COL.b, text: COL.bText },
  ink: { fill: '#CFC6F2', line: COL.ink, text: COL.ink },
} as const;
export type ToneKey = keyof typeof TONE;

interface TextStyle {
  size?: number;
  col?: string;
  bold?: boolean;
  align?: 'left' | 'center' | 'right';
}

/** Một dòng chữ, căn giữa theo chiều dọc */
export function txt(p: p5, s: string, x: number, y: number, { size = 18, col = COL.text, bold = true, align = 'center' }: TextStyle = {}) {
  p.noStroke();
  p.fill(col);
  p.textSize(size);
  p.textStyle(bold ? p.BOLD : p.NORMAL);
  p.textAlign(align === 'left' ? p.LEFT : align === 'right' ? p.RIGHT : p.CENTER, p.CENTER);
  p.text(s, x, y);
  p.textStyle(p.NORMAL);
}

/** Chữ dài tự xuống dòng theo độ rộng; trả về tung độ sau dòng cuối */
export function wrapText(p: p5, s: string, x: number, y: number, width: number, style: TextStyle = {}, leading = 1.5): number {
  const size = style.size ?? 18;
  p.textSize(size);
  p.textStyle(style.bold === false ? p.NORMAL : p.BOLD);
  const lines: string[] = [];
  for (const word of s.split(' ')) {
    const last = lines[lines.length - 1];
    if (last !== undefined && p.textWidth(`${last} ${word}`) <= width) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  lines.forEach((line, i) => txt(p, line, x, y + i * size * leading, style));
  return y + lines.length * size * leading;
}

/** Phần tử của một biểu thức: chữ hoặc phân số [tử, mẫu] */
export type Token = string | readonly [string | number, string | number] | { s: string; col: string };

/** Biểu thức có phân số, căn giữa tại (cx, y); tử ở trên, mẫu ở dưới gạch ngang */
export function expr(p: p5, tokens: readonly Token[], cx: number, y: number, { size = 26, col = COL.text }: TextStyle = {}) {
  p.textSize(size);
  p.textStyle(p.BOLD);
  const gap = size * 0.28;
  const small = size * 0.86;
  const widthOf = (t: Token) => {
    if (Array.isArray(t)) {
      p.textSize(small);
      const w = Math.max(p.textWidth(String(t[0])), p.textWidth(String(t[1]))) + 10;
      p.textSize(size);
      return w;
    }
    return p.textWidth(typeof t === 'string' ? t : (t as { s: string }).s);
  };
  const widths = tokens.map(widthOf);
  let x = cx - (widths.reduce((a, b) => a + b, 0) + gap * (tokens.length - 1)) / 2;
  tokens.forEach((t, i) => {
    const w = widths[i];
    if (Array.isArray(t)) {
      txt(p, String(t[0]), x + w / 2, y - small * 0.62, { size: small, col });
      txt(p, String(t[1]), x + w / 2, y + small * 0.68, { size: small, col });
      p.stroke(col);
      p.strokeWeight(2);
      p.line(x + 1, y, x + w - 1, y);
      p.noStroke();
    } else {
      const o = t as string | { s: string; col: string };
      txt(p, typeof o === 'string' ? o : o.s, x + w / 2, y, { size, col: typeof o === 'string' ? col : o.col });
    }
    x += w + gap;
  });
}

export interface GridStyle {
  tone?: ToneKey;
  /** 0..1: các đường ngang (chia thêm) hiện dần */
  rowsK?: number;
  weight?: number;
}

/** Hình chữ nhật chia `cols` × `rows` ô bằng nhau, tô `filled` ô theo từng cột (filled có thể lẻ) */
export function gridRect(p: p5, x: number, y: number, w: number, h: number, cols: number, rows: number, filled: number, { tone = 'a', rowsK = 1, weight = 2 }: GridStyle = {}) {
  const c = TONE[tone];
  p.noStroke();
  p.fill(255);
  p.rect(x, y, w, h);
  p.fill(c.fill);
  const cw = w / cols;
  const ch = h / rows;
  const full = Math.floor(filled / rows + 1e-9);
  if (full > 0) p.rect(x, y, full * cw, h);
  const rest = filled - full * rows;
  if (rest > 1e-6) {
    const whole = Math.floor(rest + 1e-9);
    if (whole > 0) p.rect(x + full * cw, y, cw, whole * ch);
    const part = rest - whole;
    if (part > 1e-6) p.rect(x + full * cw, y + whole * ch, cw * part, ch);
  }
  p.stroke(c.line);
  p.strokeWeight(cols > 40 || rows > 40 ? 0.7 : 1.2);
  for (let i = 1; i < cols; i++) p.line(x + i * cw, y, x + i * cw, y + h);
  if (rowsK > 0) for (let j = 1; j < rows; j++) p.line(x, y + j * ch, x + w * clamp01(rowsK), y + j * ch);
  p.noFill();
  p.strokeWeight(weight);
  p.rect(x, y, w, h);
}

/** Hình tròn chia `parts` phần bằng nhau, tô `filled` phần (có thể lẻ), bắt đầu từ vị trí 12 giờ */
export function pie(p: p5, cx: number, cy: number, r: number, parts: number, filled: number, tone: ToneKey = 'a') {
  const c = TONE[tone];
  const start = -p.HALF_PI;
  p.stroke(c.line);
  p.strokeWeight(2);
  p.fill(255);
  p.circle(cx, cy, r * 2);
  p.noStroke();
  p.fill(c.fill);
  const k = clamp01(filled / parts);
  if (k >= 0.9999) p.circle(cx, cy, r * 2);
  else if (k > 0) p.arc(cx, cy, r * 2, r * 2, start, start + p.TWO_PI * k, p.PIE);
  p.stroke(c.line);
  p.strokeWeight(1.5);
  if (parts > 1) {
    for (let i = 0; i < parts; i++) {
      const a = start + (p.TWO_PI * i) / parts;
      p.line(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
  }
  p.noFill();
  p.strokeWeight(2);
  p.circle(cx, cy, r * 2);
}

/** Tia số từ x0 đến x1: `n` khoảng bằng nhau, nhãn tại vạch i do `label(i)` trả về (null = không ghi) */
export function numberLine(p: p5, x0: number, x1: number, y: number, n: number, label: (i: number) => string | null, major = 10) {
  p.stroke(COL.text);
  p.strokeWeight(2.5);
  p.line(x0 - 14, y, x1 + 26, y);
  p.line(x1 + 26, y, x1 + 16, y - 6);
  p.line(x1 + 26, y, x1 + 16, y + 6);
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const big = i % major === 0;
    const mid = !big && major === 10 && i % 5 === 0;
    p.stroke(COL.text);
    p.strokeWeight(big ? 2.5 : 1.5);
    const h = big ? 11 : mid ? 8 : 5;
    p.line(x, y - h, x, y + h);
    const s = label(i);
    if (s !== null) txt(p, s, x, y + 28, { size: big ? 18 : 14, col: big ? COL.text : COL.muted });
  }
}

/** Sơ đồ đoạn thẳng: `parts` phần bằng nhau, mỗi phần rộng `unit` */
export function tape(p: p5, x: number, y: number, unit: number, parts: number, tone: ToneKey, filled: number, h = 26) {
  const c = TONE[tone];
  for (let i = 0; i < parts; i++) {
    p.stroke(c.line);
    p.strokeWeight(2);
    p.fill(i < filled ? c.fill : '#FFFFFF');
    p.rect(x + i * unit, y - h / 2, unit, h);
  }
}

/** Ngoặc nhọn nằm ngang (mở xuống khi up = true) với nhãn ở giữa */
export function brace(p: p5, x1: number, x2: number, y: number, label: string, col: string, up = true, size = 17) {
  const d = up ? -1 : 1;
  const m = (x1 + x2) / 2;
  const r = Math.min(10, (x2 - x1) / 4);
  p.noFill();
  p.stroke(col);
  p.strokeWeight(2);
  p.beginShape();
  p.vertex(x1, y);
  p.quadraticVertex(x1, y + d * r, x1 + r, y + d * r);
  p.vertex(m - r, y + d * r);
  p.quadraticVertex(m, y + d * r, m, y + d * r * 2);
  p.quadraticVertex(m, y + d * r, m + r, y + d * r);
  p.vertex(x2 - r, y + d * r);
  p.quadraticVertex(x2, y + d * r, x2, y);
  p.endShape();
  txt(p, label, m, y + d * (r * 2 + size * 0.85), { size, col });
}

/** Ngoặc nhọn thẳng đứng ở bên phải, nhãn đặt bên phải ngoặc */
export function braceRight(p: p5, x: number, y1: number, y2: number, label: string, col: string, size = 17) {
  const m = (y1 + y2) / 2;
  const r = 9;
  p.noFill();
  p.stroke(col);
  p.strokeWeight(2);
  p.beginShape();
  p.vertex(x, y1);
  p.quadraticVertex(x + r, y1, x + r, y1 + r);
  p.vertex(x + r, m - r);
  p.quadraticVertex(x + r, m, x + r * 2, m);
  p.quadraticVertex(x + r, m, x + r, m + r);
  p.vertex(x + r, y2 - r);
  p.quadraticVertex(x + r, y2, x, y2);
  p.endShape();
  txt(p, label, x + r * 2 + 8, m, { size, col, align: 'left' });
}
