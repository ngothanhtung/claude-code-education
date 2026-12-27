import type p5 from 'p5';
import { CHR, chromosome, gridSpots, person, punnett } from '@/lib/draw/bio';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01 } from '@/lib/draw/geometry';
import { txt } from '@/lib/draw/primary';
import { drawPaper } from '@/lib/draw/scene';

export interface SexScene {
  human: boolean;
  /** true = con đực */
  kids: readonly boolean[];
  /** 0..1 điền bảng, 1..2 sinh con */
  t: number;
  started: boolean;
  done: boolean;
}

function chick(p: p5, x: number, y: number, s: number, male: boolean) {
  p.noStroke();
  p.fill(male ? COL.b : COL.a);
  p.ellipse(x, y + s * 0.12, s * 0.8, s * 0.62);
  p.circle(x + s * 0.26, y - s * 0.22, s * 0.42);
  p.fill('#E89A1C');
  p.triangle(x + s * 0.44, y - s * 0.28, x + s * 0.44, y - s * 0.12, x + s * 0.6, y - s * 0.2);
  p.fill('#FFFFFF');
  p.circle(x + s * 0.3, y - s * 0.26, s * 0.1);
}

export function drawSex(p: p5, s: SexScene) {
  drawPaper(p);
  const k = clamp01(s.t);
  const [X, Y] = s.human ? ['X', 'Y'] : ['Z', 'W'];
  const icon = (x: number, y: number, r: number, male: boolean) => (s.human ? person(p, x, y, r, male, male ? COL.b : COL.a) : chick(p, x, y, r, male));
  // người: mẹ XX, bố XY; gà: mẹ ZW, bố ZZ
  const mother = s.human ? [X, X] : [X, Y];
  const father = s.human ? [X, Y] : [X, X];
  icon(66, 100, 60, false);
  txt(p, `♀ ${mother.join('')}`, 66, 152, { size: 18, col: COL.aText });
  icon(196, 100, 60, true);
  txt(p, `♂ ${father.join('')}`, 196, 152, { size: 18, col: COL.bText });
  txt(p, '×', 131, 100, { size: 26, col: COL.ink });
  punnett(p, {
    x: 62, y: 222, s: 96, rows: mother, cols: father, k, size: 20,
    draw: (i, j, cx, cy) => {
      const g = [mother[i], father[j]].sort((a, b) => (s.human ? (a < b ? -1 : 1) : a > b ? -1 : 1));
      const male = s.human ? g.includes('Y') : !g.includes('W');
      g.forEach((c, q) => chromosome(p, cx + (q ? 12 : -12), cy - 14, c === 'Y' || c === 'W' ? 26 : 44, c === mother[i] && q === 0 ? CHR.me : CHR.bo, { w: 9 }));
      txt(p, `${g.join('')} ${male ? '♂' : '♀'}`, cx, cy + 34, { size: 17, col: male ? COL.bText : COL.aText });
    },
  });
  // đời con sinh ngẫu nhiên
  const n = Math.floor(clamp01(s.t - 1) * s.kids.length);
  const { at, s: sz } = gridSpots(s.kids.length, 292, 74, 488, 274);
  at.forEach(([x, y], i) => i < n && icon(x, y, sz * 0.72, s.kids[i]));
  const males = s.kids.slice(0, n).filter(Boolean).length;
  if (n > 0) {
    p.noStroke();
    p.fill(COL.a);
    p.rect(300, 372, 472, 24, 6);
    p.fill(COL.b);
    p.rect(300, 372, (472 * males) / n, 24, 6);
    p.stroke(COL.text);
    p.strokeWeight(2);
    p.line(536, 364, 536, 404);
    txt(p, '50%', 536, 416, { size: 14, col: COL.muted });
    txt(p, `${males} ♂`, 312, 416, { size: 17, col: COL.bText, align: 'left' });
    txt(p, `${n - males} ♀`, 760, 416, { size: 17, col: COL.aText, align: 'right' });
  }
  caption(p, !s.started ? 'Giới tính của con phụ thuộc vào cặp NST giới tính' : s.t < 1 ? 'Ghép giao tử của mẹ với giao tử của bố' : s.done ? 'Số con càng nhiều, kết quả thường càng gần tỉ lệ 1 : 1' : 'Mỗi lần thụ tinh là một lần kết hợp ngẫu nhiên');
}
