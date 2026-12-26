import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { expr, txt } from '@/lib/draw/primary';
import { OUTCOMES, type TrialForm } from './experiment';

export interface TrialScene {
  form: TrialForm;
  trials: readonly number[];
  /** số lần đã thực hiện */
  t: number;
  done: boolean;
}

/** Kiểm đếm bằng vạch: đủ 5 thì vạch thứ năm gạch chéo qua bốn vạch trước */
function tally(p: p5, x: number, y: number, count: number, col: string) {
  p.stroke(col);
  p.strokeWeight(2.5);
  for (let i = 0; i < count; i++) {
    const g = Math.floor(i / 5);
    const gx = x + (g % 8) * 38;
    const gy = y + Math.floor(g / 8) * 28;
    const j = i % 5;
    if (j < 4) p.line(gx + j * 7, gy - 10, gx + j * 7, gy + 10);
    else p.line(gx - 4, gy + 9, gx + 25, gy - 9);
  }
}

export function drawTrials(p: p5, s: TrialScene) {
  drawPaper(p);
  const list = OUTCOMES[s.form];
  const n = s.trials.length;
  const made = Math.min(Math.floor(s.t + 1e-9), n);
  const last = made > 0 ? s.trials[made - 1] : null;
  const phase = s.done ? 1 : s.t - made;

  // hộp bóng hoặc đồng xu, kết quả lần gần nhất
  const cx = 130;
  if (s.form === 'dongxu') {
    const spin = s.done || s.t === 0 ? 1 : Math.abs(Math.cos(phase * Math.PI * 3));
    const lift = s.done || s.t === 0 ? 0 : Math.sin(phase * Math.PI) * 46;
    p.stroke(COL.rest);
    p.strokeWeight(3);
    p.fill(last === null ? '#FBF5E2' : list[last].fill);
    p.ellipse(cx, 190 - lift, 104, Math.max(8, 104 * spin));
    if (spin > 0.6) txt(p, last === null ? '?' : last === 0 ? 'S' : 'N', cx, 190 - lift, { size: 38, col: last === null ? COL.muted : list[last].text });
    txt(p, 'S: sấp, N: ngửa', cx, 268, { size: 14, col: COL.muted, bold: false });
  } else {
    p.stroke(COL.ink);
    p.strokeWeight(3);
    p.fill(255);
    p.rect(cx - 66, 150, 132, 96, 8);
    let i = 0;
    list.forEach((o) => {
      for (let j = 0; j < o.weight; j++, i++) {
        p.noStroke();
        p.fill(o.fill);
        p.circle(cx - 38 + (i % 3) * 38, 180 + Math.floor(i / 3) * 38, 30);
      }
    });
    if (last !== null) {
      p.stroke(list[last].text);
      p.strokeWeight(2);
      p.fill(list[last].fill);
      p.circle(cx, 112, 36);
    }
    txt(p, 'Lấy 1 quả rồi trả lại hộp', cx, 268, { size: 14, col: COL.muted, bold: false });
  }

  // bảng kiểm đếm
  const x = 250;
  const w = 500;
  const rowH = list.length === 2 ? 84 : 72;
  p.stroke('#B9C4DA');
  p.strokeWeight(1.5);
  p.fill('#F4F6FB');
  p.rect(x, 72, w, 32);
  txt(p, 'Khả năng', x + 56, 88, { size: 15 });
  txt(p, 'Kiểm đếm', x + 254, 88, { size: 15 });
  txt(p, 'Số lần', x + w - 38, 88, { size: 15 });
  list.forEach((o, i) => {
    const y = 104 + i * rowH;
    const count = s.trials.slice(0, made).filter((v) => v === i).length;
    p.stroke('#B9C4DA');
    p.strokeWeight(1.5);
    p.fill(255);
    p.rect(x, y, w, rowH);
    p.line(x + w - 76, y, x + w - 76, y + rowH);
    p.line(x + 112, y, x + 112, y + rowH);
    txt(p, o.name, x + 56, y + rowH / 2, { size: 17, col: o.text });
    tally(p, x + 126, y + (count > 40 ? 22 : rowH / 2), count, o.text);
    txt(p, String(count), x + w - 38, y + rowH / 2, { size: 24, col: o.text });
  });

  const k = s.trials.filter((v) => v === 0).length;
  caption(p, s.t === 0 ? (s.form === 'dongxu' ? `Tung đồng xu ${n} lần và ghi lại kết quả` : `Lấy bóng ${n} lần và ghi lại kết quả`) : s.done ? `Đã thực hiện đủ ${n} lần` : `Lần thứ ${made + 1}`);
  const y = 390;
  if (s.done) {
    txt(p, `${list[0].name}:`, 260, y, { size: 22, col: list[0].text });
    expr(p, [`${k} lần trong ${n} lần, tỉ số là`, [k, n]], 510, y, { size: 22 });
  } else txt(p, `Đã thực hiện ${made} trong ${n} lần`, 400, y, { size: 20, col: COL.muted });
  txt(p, 'Làm lại thí nghiệm, kết quả có thể khác', 400, 456, { size: 16, col: COL.muted, bold: false });
}
