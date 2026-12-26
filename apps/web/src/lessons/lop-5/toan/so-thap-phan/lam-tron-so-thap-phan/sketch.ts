import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { arrow, arrowHead, caption, clamp01, ease, lerp } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { numberLine, txt } from '@/lib/draw/primary';
import { viDec } from '@/lib/num5';

export interface RoundScene {
  value: string;
  /** hai mốc hai bên và số ở chính giữa (dạng chuỗi chuẩn) */
  lo: string;
  hi: string;
  /** vị trí của số trên đoạn từ lo đến hi, 0..1 */
  at: number;
  up: boolean;
  /** thứ tự chữ số phải xét trong chuỗi value (tính cả dấu chấm) và tên hàng của nó */
  index: number;
  placeName: string;
  digit: string;
  /** 0..1 xét chữ số, 1..2 trượt về mốc */
  t: number;
  done: boolean;
}

export function drawRounding(p: p5, s: RoundScene) {
  drawPaper(p);
  // số đã cho, tô nổi chữ số cần xét
  const cw = 34;
  const chars = s.value.replace('.', ',').split('');
  const comma = 18; // ô của dấu phẩy hẹp hơn ô chữ số
  let left = 400 - ((chars.length - 1) * cw + comma) / 2;
  chars.forEach((c, i) => {
    const w = c === ',' ? comma : cw;
    const x = left + w / 2;
    left += w;
    if (i === s.index && s.t > 0) {
      p.noStroke();
      p.fill('#FFE99A');
      p.rect(x - cw / 2 + 1, 78, cw - 2, 60, 8);
    }
    txt(p, c, x, 110, { size: 46, col: i > s.index ? COL.muted : COL.aText });
  });
  if (s.t > 0) {
    txt(p, `Chữ số ${s.placeName} là ${s.digit}: ${s.up ? 'bằng hoặc lớn hơn' : 'bé hơn'} 5 nên làm tròn ${s.up ? 'lên' : 'xuống'}`, 400, 170, { size: 18, col: COL.restText });
  }

  // tia số giữa hai mốc
  const X0 = 110;
  const X1 = 680;
  const y = 330;
  numberLine(p, X0, X1, y, 10, () => null);
  const target = s.up ? X1 : X0;
  if (s.done) {
    p.noStroke();
    p.fill('#FFE99A');
    p.rect(target - 48, y + 20, 96, 40, 20);
  }
  txt(p, viDec(s.lo), X0, y + 40, { size: 24, col: s.done && !s.up ? COL.ink : COL.text });
  txt(p, viDec(s.hi), X1, y + 40, { size: 24, col: s.done && s.up ? COL.ink : COL.text });
  txt(p, 'chính giữa', (X0 + X1) / 2, y + 34, { size: 14, col: COL.muted, bold: false });

  const home = lerp(X0, X1, s.at);
  const k = ease(clamp01(s.t - 1));
  const x = lerp(home, target, k);
  p.stroke(COL.a);
  p.strokeWeight(2);
  p.noFill();
  p.circle(home, y, 12);
  p.noStroke();
  p.fill(COL.a);
  p.circle(x, y, 15);
  txt(p, viDec(s.value), home, y - 74, { size: 24, col: COL.aText });
  arrowHead(p, home, y - 14, Math.PI / 2, COL.a, 12);
  p.stroke(COL.a);
  p.strokeWeight(2);
  p.line(home, y - 56, home, y - 26);
  if (k > 0 && Math.abs(target - home) > 24) arrow(p, home, y - 26 + 8, target, y - 26 + 8, COL.ink, { k, weight: 3, head: 12 });

  caption(p, s.t === 0 ? `${viDec(s.value)} nằm giữa ${viDec(s.lo)} và ${viDec(s.hi)}` : s.done ? `${viDec(s.value)} làm tròn thành ${viDec(s.up ? s.hi : s.lo)}` : s.t <= 1 ? 'Xét chữ số bên phải hàng làm tròn' : s.at === 0.5 ? 'Số ở chính giữa hai mốc: làm tròn lên' : `Số gần mốc ${viDec(s.up ? s.hi : s.lo)} hơn`);
}
