import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { arrowHead, caption, formulaLine } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';
import { viDec } from '@/lib/num5';

export interface ShiftScene {
  value: string;
  result: string;
  /** phép tính bằng chữ: "3,47 × 10" */
  text: string;
  /** số chữ số chuyển dấu phẩy: dương = sang phải */
  shift: number;
  t: number;
  done: boolean;
}

export function drawShift(p: p5, s: ShiftScene) {
  drawPaper(p);
  const [int, frac = ''] = s.value.split('.');
  const steps = Math.abs(s.shift);
  const dir = Math.sign(s.shift);
  // thêm sẵn chỗ cho các chữ số 0 ở hai đầu
  const pre = Math.max(0, -s.shift - int.length + 1);
  const post = Math.max(0, s.shift - frac.length);
  const row = '0'.repeat(pre) + int + frac + '0'.repeat(post);
  const from = pre + int.length; // dấu phẩy đứng trước ô thứ `from`
  const cw = Math.min(64, 640 / row.length);
  const x0 = 400 - (row.length * cw) / 2;
  const y = 220;
  const at = from + dir * s.t;

  for (let c = 0; c < row.length; c++) {
    const added = c < pre || c >= pre + int.length + frac.length;
    // chữ số 0 thêm vào chỉ hiện khi dấu phẩy đi tới
    if (added && !(dir > 0 ? at > c + 0.5 : at < c + 1.5)) continue;
    const front = s.done && dir > 0 && row.slice(0, c + 1).split('').every((d) => d === '0') && c < at - 1;
    p.stroke('#D5DDEC');
    p.strokeWeight(1.5);
    p.fill(added ? '#D6F1ED' : '#FFFFFF');
    p.rect(x0 + c * cw + 2, y - 40, cw - 4, 80, 8);
    txt(p, row[c], x0 + (c + 0.5) * cw, y, { size: Math.min(46, cw * 0.8), col: front ? '#C3CBDB' : added ? COL.bText : COL.text });
  }

  // các bước nhảy đã đi qua
  for (let i = 0; i < steps; i++) {
    const k = Math.max(0, Math.min(1, s.t - i));
    if (k === 0) continue;
    const a = x0 + (from + dir * i) * cw;
    const b = a + dir * cw;
    p.noFill();
    p.stroke(COL.a);
    p.strokeWeight(3);
    p.beginShape();
    for (let j = 0; j <= 16; j++) {
      const u = (j / 16) * k;
      p.vertex(a + (b - a) * u, y + 52 + 34 * Math.sin(Math.PI * u));
    }
    p.endShape();
    if (k === 1) {
      arrowHead(p, b, y + 52, -Math.PI / 2 + dir * 0.35, COL.a, 11);
      txt(p, String(i + 1), (a + b) / 2, y + 102, { size: 16, col: COL.aText });
    }
  }
  const cxAt = x0 + at * cw;
  const showComma = !(s.done && !s.result.includes('.')) && !(s.t === 0 && !s.value.includes('.'));
  if (showComma) {
    p.noStroke();
    p.fill(COL.a);
    p.circle(cxAt, y + 26, 12);
    p.stroke(COL.a);
    p.strokeWeight(5);
    p.line(cxAt + 1, y + 30, cxAt - 5, y + 42);
  }

  caption(p, s.t === 0 ? s.text : s.done ? `Dấu phẩy đã chuyển sang ${dir > 0 ? 'phải' : 'trái'} ${steps} chữ số` : `Chuyển dấu phẩy sang bên ${dir > 0 ? 'phải' : 'trái'}, chữ số thứ ${Math.floor(s.t) + 1}`);
  formulaLine(p, `${s.text} = ${s.done ? viDec(s.result) : '?'}`, 400);
  if (pre + post > 0) txt(p, 'Thiếu chữ số thì viết thêm chữ số 0', 400, 452, { size: 16, col: COL.muted, bold: false });
}
