import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01 } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';

export const SPORTS = ['Bóng đá', 'Cầu lông', 'Bơi', 'Cờ vua'] as const;
/** màu nền và màu chữ đậm của từng phần */
const SLICES = [
  { fill: '#F4A9A6', text: COL.aText },
  { fill: '#9FD9CF', text: COL.bText },
  { fill: '#CFC6F2', text: COL.ink },
  { fill: '#F9D9A8', text: COL.restText },
];

export interface PieScene {
  /** phần trăm của bốn môn, tổng 100 */
  parts: readonly number[];
  total: number;
  ask: number;
  missing: boolean;
  /** 0..1 đọc biểu đồ, 1..2 tính phần được hỏi */
  t: number;
  done: boolean;
}

export function drawPie(p: p5, s: PieScene) {
  drawPaper(p);
  const cx = 250;
  const cy = 250;
  const r = 165;
  const out = clamp01(s.t) * 16;
  let a = -p.HALF_PI;
  s.parts.forEach((v, i) => {
    const b = a + (p.TWO_PI * v) / 100;
    const mid = (a + b) / 2;
    const focus = i === s.ask;
    const dx = focus ? Math.cos(mid) * out : 0;
    const dy = focus ? Math.sin(mid) * out : 0;
    p.stroke(255);
    p.strokeWeight(3);
    p.fill(SLICES[i].fill);
    p.arc(cx + dx, cy + dy, r * 2, r * 2, a, b, p.PIE);
    const known = !(s.missing && i === 3) || s.done;
    // phần nhỏ thì ghi số ở ngoài hình tròn
    const d = v < 10 ? r + 24 : r * 0.64;
    txt(p, known ? `${v}%` : '?', cx + dx + Math.cos(mid) * d, cy + dy + Math.sin(mid) * d, { size: 22, col: SLICES[i].text });
    a = b;
  });

  SPORTS.forEach((name, i) => {
    const y = 128 + i * 58;
    const focus = i === s.ask && s.t > 0;
    if (focus) {
      p.noStroke();
      p.fill('#FFF3C4');
      p.rect(478, y - 24, 280, 48, 10);
    }
    p.noStroke();
    p.fill(SLICES[i].fill);
    p.rect(494, y - 12, 24, 24, 5);
    txt(p, name, 532, y, { size: 19, align: 'left' });
    if (focus && !s.missing) txt(p, s.done ? `${(s.total * s.parts[i]) / 100} học sinh` : '? học sinh', 742, y, { size: 18, col: SLICES[i].text, align: 'right' });
    if (focus && s.missing) txt(p, s.done ? `${s.parts[i]}%` : '?%', 742, y, { size: 20, col: SLICES[i].text, align: 'right' });
  });
  txt(p, 'Cả hình tròn là 100%', 494, 362, { size: 17, col: COL.muted, align: 'left', bold: false });
  if (!s.missing) txt(p, `ứng với ${s.total} học sinh`, 494, 388, { size: 17, col: COL.muted, align: 'left', bold: false });
  caption(p, s.t === 0 ? 'Môn thể thao yêu thích của học sinh' : s.t < 1 ? `Tìm phần của môn ${SPORTS[s.ask].toLowerCase()} trên biểu đồ` : s.done ? `Môn ${SPORTS[s.ask].toLowerCase()} chiếm ${s.parts[s.ask]}% số học sinh` : s.missing ? 'Lấy 100% trừ đi các phần đã biết' : `Tìm ${s.parts[s.ask]}% của ${s.total}`);
}
