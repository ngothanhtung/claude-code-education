import type p5 from 'p5';
import { WIRE, flow, wire } from '@/lib/draw/circuit';
import { COL } from '@/lib/draw/colors';
import { arrowHead, caption, clamp01, formulaLine, type Pt } from '@/lib/draw/geometry';
import { bubbles, mix } from '@/lib/draw/lab';
import { txt } from '@/lib/draw/primary';
import { drawPaper } from '@/lib/draw/scene';
import { fmt, fmtG } from '@/lib/format';

export interface KettleScene {
  V: number;
  P: number;
  H: number;
  temp: number;
  seconds: number;
  started: boolean;
  done: boolean;
}

/** Ấm điện: dây đốt đỏ dần, nước nóng lên, nhiệt kế ở bên phải */
export function drawKettle(p: p5, s: KettleScene) {
  drawPaper(p);
  const [x0, x1, top, bot] = [170, 430, 130, 390];
  const level = bot - 34 - (s.V / 3) * 190;
  const hot = clamp01((s.temp - 20) / 80);
  const on = s.started && !s.done;
  // tay cầm, vòi, thân ấm
  p.noFill();
  p.stroke('#5B6478');
  p.strokeWeight(16);
  p.arc(x0, 250, 110, 150, Math.PI / 2, Math.PI * 1.5);
  p.noStroke();
  p.fill('#EDF1F8');
  p.beginShape();
  p.vertex(x1 - 4, 176);
  p.vertex(x1 + 62, 150);
  p.vertex(x1 + 50, 178);
  p.vertex(x1 - 4, 244);
  p.endShape(p.CLOSE);
  p.stroke('#7C8AA5');
  p.strokeWeight(3);
  p.fill('#F7F9FD');
  p.rect(x0, top, x1 - x0, bot - top, 26, 26, 12, 12);
  // nước
  p.noStroke();
  p.fill(mix('#BFE0F7', '#F6C9B8', hot * 0.55));
  p.rect(x0 + 6, level, x1 - x0 - 12, bot - 6 - level, 4, 4, 10, 10);
  if (s.started && s.temp > 45) {
    bubbles(p, 300, bot - 40, level, 200, Math.min(1, (s.temp - 40) / 60), 3);
  }
  // dây đốt nóng
  p.noFill();
  p.stroke(on ? '#F0531F' : '#8A93A8');
  p.strokeWeight(7);
  p.beginShape();
  for (let x = 206; x <= 394; x += 4) p.vertex(x, bot - 24 + 7 * Math.sin((x - 206) / 9));
  p.endShape();
  // nắp, đế, dây điện
  p.noStroke();
  p.fill('#5B6478');
  p.rect(x0 + 30, top - 14, x1 - x0 - 60, 14, 6, 6, 0, 0);
  p.rect(x0 - 10, bot, x1 - x0 + 20, 16, 6);
  p.rect(292, top - 26, 16, 12, 4);
  const cord: Pt[] = [[x0 - 10, bot + 8], [60, bot + 8], [60, 330]];
  wire(p, cord, 4);
  if (on) {
    // dòng điện xoay chiều: hạt điện tích dao động qua lại
    flow(p, cord, 13 * Math.sin((performance.now() / 1000) * 9), 26);
  }
  p.noStroke();
  p.fill('#3A4152');
  p.rect(38, 280, 44, 50, 8);
  txt(p, '~', 60, 304, { size: 28, col: '#FFFFFF' });
  // hơi nước
  if (s.temp > 90 && s.started) {
    p.noFill();
    p.stroke(180, 192, 214, 170);
    p.strokeWeight(4);
    const now = performance.now() / 600;
    for (let i = 0; i < 3; i++) {
      p.beginShape();
      for (let y = 0; y < 46; y += 4) p.vertex(462 + i * 15 + 6 * Math.sin(y / 9 + now + i), 140 - y - i * 6);
      p.endShape();
    }
  }
  // nhiệt kế
  const [tx, ty0, ty1] = [620, 380, 120];
  const Y = (c: number) => ty0 - ((ty0 - ty1) * c) / 100;
  p.stroke('#7C8AA5');
  p.strokeWeight(3);
  p.fill(255);
  p.rect(tx - 10, ty1 - 14, 20, ty0 - ty1 + 24, 10);
  p.fill(COL.a);
  p.noStroke();
  p.circle(tx, ty0 + 18, 38);
  p.rect(tx - 5, Y(s.temp), 10, ty0 + 10 - Y(s.temp));
  for (let c = 0; c <= 100; c += 20) {
    p.stroke(COL.text);
    p.strokeWeight(1.5);
    p.line(tx + 14, Y(c), tx + 24, Y(c));
    txt(p, String(c), tx + 32, Y(c), { size: 14, col: COL.muted, align: 'left' });
  }
  txt(p, `${fmt(s.temp, 0)} °C`, tx - 22, Y(s.temp), { size: 20, col: COL.aText, align: 'right' });
  txt(p, `${fmt(s.V)} lít nước`, 300, (level + bot) / 2 - 12, { size: 18, col: COL.ink });
  txt(p, `${fmtG(s.P)} W`, 300, 158, { size: 18, col: COL.aText });
  caption(p, !s.started ? 'Dòng điện chạy qua dây đốt sẽ làm dây nóng lên' : s.done ? 'Nước sôi: điện năng đã chuyển thành nhiệt' : 'Dòng điện xoay chiều làm nóng dây đốt, dây truyền nhiệt cho nước');
  if (s.started) formulaLine(p, `Thời gian đun: ${fmt(s.seconds, s.done ? 2 : 0)} giây`, 456);
}

export interface LedScene {
  f: number;
  /** số chu kì đã qua, 0..3 */
  t: number;
  done: boolean;
}

/** Hai đèn LED ngược chiều: mỗi nửa chu kì một đèn sáng; chuyển động chiếu chậm */
export function drawLeds(p: p5, s: LedScene) {
  drawPaper(p);
  const moving = s.t > 0 && !s.done;
  const i = moving ? Math.sin(2 * Math.PI * s.t) : 0;
  // mạch điện
  const [L, R, T, Bt] = [70, 350, 130, 390];
  const main: Pt[] = [[L, 236], [L, T], [R, T], [R, 170]];
  const back: Pt[] = [[R, 350], [R, Bt], [L, Bt], [L, 284]];
  const [xa, xb] = [290, 390];
  wire(p, main);
  wire(p, back);
  for (const x of [xa, xb]) wire(p, [[R, 170], [x, 170], [x, 350], [R, 350]]);
  if (i !== 0) {
    // quãng đường hạt đi được tỉ lệ với tích phân của i nên hạt chạy qua chạy lại
    const off = (60 * (1 - Math.cos(2 * Math.PI * s.t))) / 2;
    flow(p, main, off);
    flow(p, back, off);
    const x = i > 0 ? xa : xb;
    flow(p, [[R, 170], [x, 170], [x, 350], [R, 350]], off);
  }
  // nguồn xoay chiều
  p.fill(255);
  p.stroke(WIRE);
  p.strokeWeight(2.5);
  p.circle(L, 260, 48);
  txt(p, '~', L, 258, { size: 30, col: COL.ink });
  led(p, xa, 260, true, Math.max(0, i), COL.a);
  led(p, xb, 260, false, Math.max(0, -i), COL.b);
  txt(p, 'Đèn 1', xa - 34, 260, { size: 16, col: COL.aText, align: 'right' });
  txt(p, 'Đèn 2', xb + 34, 260, { size: 16, col: COL.bText, align: 'left' });
  // đồ thị i theo thời gian: ba chu kì
  const [gx, gy, gw, gh] = [500, 260, 250, 84];
  p.stroke(COL.text);
  p.strokeWeight(2);
  p.line(gx, gy, gx + gw + 14, gy);
  p.line(gx, gy + gh + 20, gx, gy - gh - 20);
  arrowHead(p, gx + gw + 18, gy, 0, COL.text, 10);
  arrowHead(p, gx, gy - gh - 24, -Math.PI / 2, COL.text, 10);
  txt(p, 'i', gx - 14, gy - gh - 16, { size: 17 });
  txt(p, 't', gx + gw + 14, gy + 18, { size: 17 });
  const end = Math.min(3, s.t);
  p.strokeWeight(3.5);
  for (let k = 0; k < end * 60; k++) {
    const [u0, u1] = [k / 60, Math.min(end, (k + 1) / 60)];
    p.stroke(Math.sin(2 * Math.PI * (u0 + 0.004)) > 0 ? COL.a : COL.b);
    p.line(gx + (gw * u0) / 3, gy - gh * Math.sin(2 * Math.PI * u0), gx + (gw * u1) / 3, gy - gh * Math.sin(2 * Math.PI * u1));
  }
  if (end >= 1) {
    p.stroke(COL.muted);
    p.strokeWeight(1.5);
    p.line(gx, gy + gh + 14, gx + gw / 3, gy + gh + 14);
    txt(p, 'T', gx + gw / 6, gy + gh + 30, { size: 17, col: COL.ink });
    p.stroke(COL.muted);
    p.line(gx + gw / 3, gy - 6, gx + gw / 3, gy + gh + 20);
  }
  caption(p, s.t <= 0 ? 'Hai đèn LED mắc ngược chiều nhau' : s.done ? 'Mỗi chu kì mỗi đèn sáng một lần, dòng điện đổi chiều hai lần' : i > 0 ? 'Dòng điện chạy theo chiều thứ nhất: đèn 1 sáng (chiếu chậm)' : 'Dòng điện đổi chiều: đèn 2 sáng (chiếu chậm)');
  if (s.done) formulaLine(p, `Thực tế: ${s.f} chu kì trong 1 giây`, 458);
}

function led(p: p5, x: number, y: number, down: boolean, glow: number, col: string) {
  if (glow > 0) {
    p.noStroke();
    const c = p.color(col);
    c.setAlpha(46 * glow);
    p.fill(c);
    for (let k = 1; k <= 3; k++) p.circle(x, y, 44 + k * 20 * glow);
  }
  const d = down ? 1 : -1;
  p.stroke(WIRE);
  p.strokeWeight(2.5);
  p.fill(glow > 0 ? col : '#FFFFFF');
  p.triangle(x - 17, y - 14 * d, x + 17, y - 14 * d, x, y + 14 * d);
  p.line(x - 17, y + 14 * d, x + 17, y + 14 * d);
}
