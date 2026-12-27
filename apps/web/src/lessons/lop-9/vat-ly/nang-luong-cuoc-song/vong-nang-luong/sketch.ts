import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { arrow, caption, clamp01, formulaLine } from '@/lib/draw/geometry';
import { halo } from '@/lib/draw/math9';
import { txt } from '@/lib/draw/primary';
import { drawPaper } from '@/lib/draw/scene';

export interface CycleScene {
  /** 0..1 nắng tới Trái Đất, 1..2 bay hơi, gió, mưa, 2..3 quang hợp, 3..4 nhiên liệu hóa thạch và nhiệt tỏa ra */
  t: number;
  done: boolean;
  total: string;
  stored: string;
}

/** Bức tranh vòng năng lượng: biển bên trái, ruộng lúa bên phải, lớp đất có than, dầu */
export function drawCycle(p: p5, s: CycleScene) {
  drawPaper(p);
  const k = [0, 1, 2, 3].map((i) => clamp01(s.t - i));
  const now = performance.now() / 1000;
  p.noStroke();
  p.fill('#EAF4FC');
  p.rect(20, 56, 760, 274);
  // biển, đất, lớp đất sâu
  p.fill('#8CC4EC');
  p.rect(20, 316, 270, 114);
  p.fill('#CFE7B8');
  p.beginShape();
  p.vertex(270, 330);
  p.vertex(330, 300);
  p.vertex(780, 300);
  p.vertex(780, 340);
  p.vertex(270, 340);
  p.endShape(p.CLOSE);
  p.fill('#D9C7A8');
  p.rect(280, 336, 500, 94);
  p.fill('#4A4A55');
  p.ellipse(560, 396, 210, 32);
  // Mặt Trời
  const sun = [400, 110] as const;
  p.fill(255, 210, 70, 90);
  p.circle(sun[0], sun[1], 104 + 4 * Math.sin(now * 2));
  p.fill('#F6B72C');
  p.circle(sun[0], sun[1], 74);
  halo(p, 'Mặt Trời', sun[0], sun[1], { size: 15, col: COL.restText });
  // mây
  const cloud = (x: number, y: number) => {
    p.noStroke();
    p.fill('#FFFFFF');
    p.ellipse(x, y, 90, 34);
    p.ellipse(x - 22, y - 12, 44, 34);
    p.ellipse(x + 14, y - 16, 52, 40);
  };
  cloud(170, 150);
  // cây lúa
  for (let i = 0; i < 17; i++) {
    const x = 470 + i * 18;
    const h = 24 + 12 * k[2];
    const sway = 3 * Math.sin(now * 1.6 + i);
    p.noFill();
    p.stroke('#4E9A3B');
    p.strokeWeight(3);
    p.line(x, 302, x + sway, 302 - h);
    p.line(x, 302 - h * 0.4, x - 8 + sway, 302 - h * 0.85);
    if (k[2] > 0.5) {
      p.noStroke();
      p.fill('#E4B33A');
      p.ellipse(x + sway + 3, 300 - h, 6, 12);
    }
  }
  // nắng
  const ray = (x: number, y: number) => arrow(p, sun[0] + (x - sun[0]) * 0.26, sun[1] + (y - sun[1]) * 0.26, x, y, '#E89A1C', { weight: 4, head: 13, k: k[0] });
  ray(230, 304);
  ray(400, 290);
  ray(570, 262);
  ray(690, 264);
  // bay hơi, gió, mưa
  if (k[1] > 0) {
    arrow(p, 90, 304, 120, 186, COL.b, { weight: 3.5, k: k[1] });
    halo(p, 'bay hơi', 66, 244, { size: 15, col: COL.bText });
    arrow(p, 226, 142, 318, 200, COL.b, { weight: 3.5, k: k[1] });
    halo(p, 'gió, mưa', 296, 158, { size: 15, col: COL.bText });
  }
  if (k[2] > 0) halo(p, 'quang hợp: cây tích trữ năng lượng', 620, 226, { size: 15, col: '#2F6B22' });
  if (k[3] > 0) {
    arrow(p, 700, 318, 650, 384, COL.text, { weight: 3.5, k: k[3] });
    txt(p, 'than, dầu, khí', 560, 396, { size: 15, col: '#FFFFFF' });
    halo(p, 'hàng triệu năm', 722, 366, { size: 14, col: COL.restText });
    arrow(p, 742, 290, 742, 94, COL.a, { weight: 3.5, k: k[3] });
    halo(p, 'nhiệt tỏa', 742, 72, { size: 15, col: COL.aText });
  }
  halo(p, 'biển', 150, 372, { size: 16, col: COL.ink });
  caption(p, s.t < 1 ? 'Mặt Trời truyền năng lượng đến Trái Đất' : s.t < 2 ? 'Nước bay hơi, không khí chuyển động tạo gió và mưa' : s.t < 3 ? 'Cây xanh tích trữ một phần năng lượng' : 'Xác sinh vật vùi lâu thành nhiên liệu hóa thạch; nhiệt tỏa lại không gian', 36);
  if (s.done) formulaLine(p, `Ruộng nhận ${s.total};  cây tích trữ ${s.stored}`, 460);
}
