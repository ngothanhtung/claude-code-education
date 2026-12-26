import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, dashedPoly } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { brace, braceRight, tape, txt } from '@/lib/draw/primary';

export interface TapeScene {
  sum: boolean;
  m: number;
  n: number;
  unit: number;
  /** 0..1 vẽ sơ đồ, 1..2 tìm giá trị một phần, 2..3 tìm hai số */
  t: number;
  done: boolean;
}

export function drawTape(p: p5, s: TapeScene) {
  drawPaper(p);
  const { m, n, unit, sum } = s;
  const parts = sum ? m + n : n - m;
  const given = parts * unit;
  const w = Math.min(90, 440 / n);
  const x = 150;
  const y1 = 146;
  const y2 = 256;
  const one = s.t >= 1.99 || s.done;
  const drawn = (total: number) => Math.min(total, Math.floor(total * Math.min(1, s.t) + 1e-9));
  const a = s.t === 0 ? m : Math.max(drawn(m), 0);
  const b = s.t === 0 ? n : Math.max(drawn(n), 0);

  txt(p, 'Lớp 5A', x - 18, y1, { size: 18, col: COL.aText, align: 'right' });
  txt(p, 'Lớp 5B', x - 18, y2, { size: 18, col: COL.bText, align: 'right' });
  tape(p, x, y1, w, m, 'a', s.t === 0 ? 0 : a, 40);
  tape(p, x, y2, w, n, 'b', s.t === 0 ? 0 : b, 40);
  if (one) {
    for (let i = 0; i < m; i++) txt(p, String(unit), x + (i + 0.5) * w, y1, { size: 19, col: COL.aText });
    for (let i = 0; i < n; i++) txt(p, String(unit), x + (i + 0.5) * w, y2, { size: 19, col: COL.bText });
  } else if (s.t > 1) {
    txt(p, '?', x + w / 2, y1, { size: 21, col: COL.aText });
  }

  brace(p, x, x + m * w, y1 - 28, s.done ? `${m * unit} cây` : '? cây', COL.aText, true);
  brace(p, x, x + n * w, y2 + 28, s.done ? `${n * unit} cây` : '? cây', COL.bText, false);
  if (sum) {
    braceRight(p, x + n * w + 16, y1 - 20, y2 + 20, `${given} cây`, COL.ink, 19);
  } else {
    dashedPoly(p, [[x + m * w, y1 + 20], [x + m * w, y2 - 20]], COL.ink);
    brace(p, x + m * w, x + n * w, y1 + 34, `${given} cây`, COL.ink, true, 19);
  }

  caption(p,
    s.t <= 1 ? `Số cây lớp 5A là ${m} phần, số cây lớp 5B là ${n} phần như thế`
    : s.t < 2 ? (sum ? `Tổng số phần bằng nhau: ${m} + ${n} = ${parts} (phần)` : `Hiệu số phần bằng nhau: ${n} − ${m} = ${parts} (phần)`)
    : `Mỗi phần là ${given} : ${parts} = ${unit} (cây)`);
  if (s.done) txt(p, `Lớp 5A: ${unit} × ${m} = ${m * unit} (cây)     Lớp 5B: ${unit} × ${n} = ${n * unit} (cây)`, 400, 420, { size: 20 });
  else txt(p, `${given} cây ứng với ${parts} phần bằng nhau`, 400, 420, { size: 20, col: COL.muted });
}
