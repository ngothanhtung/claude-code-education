import type p5 from 'p5';
import { CHR, cell, chromosome } from '@/lib/draw/bio';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, ease, lerp } from '@/lib/draw/geometry';
import { txt } from '@/lib/draw/primary';
import { drawPaper } from '@/lib/draw/scene';

/** Tế bào mẫu 2n = 4: một cặp dài, một cặp ngắn */
const SET = [
  { len: 74, col: CHR.me, x: -62, y: -58 },
  { len: 74, col: CHR.bo, x: 48, y: -66 },
  { len: 46, col: CHR.me, x: 66, y: 52 },
  { len: 46, col: CHR.bo, x: -50, y: 60 },
] as const;
const CY = 240;

export interface DivisionScene {
  t: number;
  started: boolean;
  done: boolean;
}

function spindle(p: p5, x1: number, x2: number, y: number, h: number, a: number) {
  if (a <= 0) return;
  p.noFill();
  p.stroke(120, 132, 165, 150 * a);
  p.strokeWeight(1.5);
  for (let i = -3; i <= 3; i++) p.bezier(x1, y, x1 + (x2 - x1) * 0.3, y + i * h * 0.3, x1 + (x2 - x1) * 0.7, y + i * h * 0.3, x2, y);
  p.noStroke();
  p.fill(COL.restText);
  p.circle(x1, y, 9);
  p.circle(x2, y, 9);
}

/** Dải tên các kì ở cuối canvas, kì đang diễn ra được tô nổi */
function stages(p: p5, names: readonly string[], cur: number) {
  const w = 760 / names.length;
  names.forEach((n, i) => {
    p.stroke('#B9C4DA');
    p.strokeWeight(1.2);
    p.fill(i === cur ? COL.ink : '#FFFFFF');
    p.rect(20 + i * w + 2, 452, w - 4, 34, 8);
    txt(p, n, 20 + (i + 0.5) * w, 469, { size: names.length > 5 ? 14 : 16, col: i === cur ? '#FFFFFF' : COL.muted });
  });
}

export function drawMitosis(p: p5, s: DivisionScene) {
  drawPaper(p);
  const t = s.t;
  const st = s.done ? 4 : Math.min(4, Math.floor(t));
  const u = ease(clamp01(t - st));
  // xếp hàng dọc ở kì giữa: tâm động thẳng cột
  let acc = 0;
  const heights = SET.map((c) => c.len + 10);
  const total = heights.reduce((a, b) => a + b, 0);
  const plate = SET.map((c, i) => {
    const y = CY - total / 2 + acc + c.len * 0.42 + 5;
    acc += heights[i];
    return y;
  });
  const apart = st < 3 ? 0 : st === 3 ? u : 1;
  const split = st === 4 ? (s.done ? 1 : u) : 0;
  const pole = 175 + split * 15;
  if (split > 0) {
    const dx = lerp(96, 190, split);
    cell(p, 400 - dx, CY, lerp(190, 165, split), 172, split, 112);
    cell(p, 400 + dx, CY, lerp(190, 165, split), 172, split, 112);
  } else cell(p, 400, CY, lerp(215, 285, apart), 176, st === 0 ? 1 : st === 1 ? 1 - u : 0, 118);
  spindle(p, 400 - pole - 40, 400 + pole + 40, CY, 150, st === 1 ? u : st === 2 || st === 3 ? 1 : 0);
  SET.forEach((c, i) => {
    const [sx, sy] = [400 + c.x, CY + c.y];
    const k = st < 2 ? 0 : st === 2 ? clamp01(u * 1.6) : 1;
    const [x, y] = [lerp(sx, 400, k), lerp(sy, plate[i], k)];
    if (apart > 0) {
      const d = apart * 130 + split * 60;
      for (const dir of [-1, 1]) {
        // về tế bào con: các NST xếp lại trong nhân
        chromosome(p, lerp(400 + dir * d, 400 + dir * 190 + c.x * 0.75, split), lerp(y, CY + c.y * 0.85, split), c.len, c.col, { w: 10, bend: -dir * 16 * apart * (1 - split) });
      }
      return;
    }
    const dup = st > 0 || u > 0.55;
    chromosome(p, x, y, c.len, c.col, { dup, w: st === 0 ? 5 : lerp(5, 10, st === 1 ? u : 1) });
  });
  stages(p, ['Kì trung gian', 'Kì đầu', 'Kì giữa', 'Kì sau', 'Kì cuối'], s.started ? st : -1);
  if (s.done) {
    txt(p, '2n = 4', 210, 432, { size: 17, col: COL.ink });
    txt(p, '2n = 4', 590, 432, { size: 17, col: COL.ink });
  }
  caption(p, !s.started ? 'Tế bào mẫu có 2n = 4' : s.done ? 'Hai tế bào con có bộ NST giống nhau và giống tế bào mẹ' : ['Mỗi NST nhân đôi thành NST kép', 'NST co xoắn, màng nhân tiêu biến, thoi phân bào hình thành', 'NST kép xếp thành một hàng ở mặt phẳng xích đạo', 'Hai chromatid tách nhau, di chuyển về hai cực', 'Màng nhân hình thành, tế bào chất phân chia'][st], 32);
}

export function drawMeiosis(p: p5, s: DivisionScene & { female: boolean }) {
  drawPaper(p);
  const st = s.done ? 5 : Math.min(5, Math.floor(s.t));
  const u = ease(clamp01(s.t - st));
  // sau kì đầu I: hai chromatid cạnh nhau của cặp dài trao đổi đoạn
  const crossed = st > 0 || u > 0.8;
  const tips = (i: number): [string | null, string | null] => (crossed && i === 0 ? [null, CHR.bo] : crossed && i === 1 ? [CHR.me, null] : [null, null]);
  const pairPos = (i: number): [number, number] => [400 + (i % 2 ? 19 : -19), CY + (i < 2 ? -62 : 62)];
  if (st < 3) {
    const apart = st === 2 ? u : 0;
    cell(p, 400, CY, lerp(215, 290, apart), 176, st === 0 ? 1 - u : 0, 118);
    spindle(p, 185 - apart * 40, 615 + apart * 40, CY, 150, st === 0 ? u : 1);
    SET.forEach((c, i) => {
      const [px, py] = pairPos(i);
      const k = st === 0 ? clamp01(u * 1.4) : 1;
      const dir = i % 2 ? 1 : -1;
      chromosome(p, lerp(400 + c.x, px, k) + dir * apart * 130, lerp(CY + c.y, py, k), c.len, c.col, { dup: true, w: 10, tips: tips(i) });
    });
  } else {
    // giảm phân II: hai tế bào n kép, mỗi tế bào tách hai chromatid theo chiều dọc
    const split = st === 3 ? 0 : st === 4 ? u * 0.55 : lerp(0.55, 1, s.done ? 1 : u);
    const dx = st === 3 ? lerp(120, 190, u) : 190;
    for (const side of [-1, 1]) {
      const cx = 400 + side * dx;
      const ids = side < 0 ? [0, 2] : [1, 3];
      if (split < 0.55) cell(p, cx, CY, 150, lerp(150, 178, split * 1.8), st === 3 ? 1 - u : 0, 90);
      else {
        for (const v of [-1, 1]) {
          // tế bào cái: một tế bào con lớn thành trứng, ba tế bào nhỏ là thể cực
          const egg = s.female && side < 0 && v < 0;
          const r = s.female ? (egg ? 98 : 62) : 84;
          cell(p, cx, CY + v * 92 * split, lerp(140, r * 1.25, (split - 0.55) / 0.45), lerp(96, r * 0.92, (split - 0.55) / 0.45));
        }
      }
      ids.forEach((i, j) => {
        const c = SET[i];
        const x = cx + (j ? 34 : -34);
        const tp = tips(i);
        if (split === 0) chromosome(p, x, CY, c.len, c.col, { dup: true, w: 10, tips: tp });
        else [-1, 1].forEach((v, q) => chromosome(p, x, CY + v * 92 * split, c.len, c.col, { w: 10, tips: [tp[q]] }));
      });
    }
  }
  stages(p, ['Kì đầu I', 'Kì giữa I', 'Kì sau I', 'Kì cuối I', 'Kì sau II', 'Kì cuối II'], s.started ? st : -1);
  if (s.done) {
    const names = s.female ? ['trứng', 'thể cực', 'thể cực', 'thể cực'] : ['n = 2', 'n = 2', 'n = 2', 'n = 2'];
    [[s.female ? 48 : 58, 148], [742, 148], [58, 332], [742, 332]].forEach(([x, y], i) => txt(p, names[i], x, y, { size: 15, col: i ? COL.muted : COL.ink }));
  }
  caption(p, !s.started ? 'Tế bào mẫu 2n = 4, các NST đã nhân đôi' : s.done ? 'Bốn tế bào con, mỗi tế bào có số NST giảm một nửa' : ['Các NST kép tương đồng bắt cặp, có thể trao đổi đoạn', 'Các cặp NST kép xếp thành hai hàng ở mặt phẳng xích đạo', 'Mỗi NST kép trong cặp tương đồng đi về một cực', 'Hai tế bào con, mỗi tế bào có n NST kép', 'Hai chromatid của mỗi NST kép tách nhau', 'Tạo thành bốn tế bào con có n NST đơn'][st], 32);
}
