import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01 } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';

export type TimeOp = 'cong' | 'tru' | 'nhan' | 'chia';

export interface TimeScene {
  op: TimeOp;
  h1: number;
  m1: number;
  h2: number;
  m2: number;
  k: number;
  /** kết quả tính theo cột trước khi đổi, và kết quả cuối */
  rawH: number;
  rawM: number;
  h: number;
  m: number;
  /** hai nhịp: cộng/nhân = tính rồi đổi; trừ = đổi rồi tính; chia = chia giờ rồi chia phút */
  t: number;
  done: boolean;
}

const CH = 205; // tâm cột giờ
const CM = 345; // tâm cột phút

export function drawTime(p: p5, s: TimeScene) {
  drawPaper(p);
  const { op } = s;
  const step = s.done ? 2 : Math.floor(s.t + 1e-9);

  // bảng hai cột
  p.stroke('#B9C4DA');
  p.strokeWeight(1.5);
  p.fill('#F4F6FB');
  p.rect(135, 66, 140, 36);
  p.rect(275, 66, 140, 36);
  txt(p, 'giờ', CH, 84, { size: 18, col: COL.ink });
  txt(p, 'phút', CM, 84, { size: 18, col: COL.ink });
  const row = (y: number, h: string, m: string, col: string, size = 34) => {
    txt(p, h, CH, y, { size, col });
    txt(p, m, CM, y, { size, col });
  };
  const line = (y: number) => {
    p.stroke(COL.text);
    p.strokeWeight(3);
    p.line(120, y, 415, y);
  };

  if (op === 'chia') {
    const r = s.h1 % s.k;
    row(136, String(s.h1), String(s.m1), COL.aText);
    txt(p, `: ${s.k}`, 454, 136, { size: 34, col: COL.bText });
    if (step >= 1) txt(p, r > 0 ? `dư ${r}` : 'dư 0', CH, 190, { size: 22, col: COL.muted });
    if (step >= 1 && r > 0) {
      txt(p, `${r} giờ = ${r * 60}`, CM, 190, { size: 22, col: COL.restText });
      txt(p, `${r * 60} + ${s.m1} = ${r * 60 + s.m1}`, CM, 226, { size: 22, col: COL.restText });
    }
    line(262);
    row(302, step >= 1 ? String(s.h) : '?', s.done ? String(s.m) : '?', COL.ink);
  } else {
    const borrow = op === 'tru' && s.m1 < s.m2;
    row(136, String(s.h1), String(s.m1), COL.aText);
    if (borrow && step >= 1) {
      p.stroke(COL.a);
      p.strokeWeight(2.5);
      p.line(CH - 24, 146, CH + 24, 126);
      p.line(CM - 30, 146, CM + 30, 126);
      txt(p, String(s.h1 - 1), CH + 44, 118, { size: 22, col: COL.restText });
      txt(p, String(s.m1 + 60), CM + 50, 118, { size: 22, col: COL.restText });
    }
    if (op === 'nhan') txt(p, `× ${s.k}`, 454, 166, { size: 34, col: COL.bText });
    else {
      txt(p, op === 'cong' ? '+' : '−', 112, 166, { size: 34 });
      row(196, String(s.h2), String(s.m2), COL.bText);
    }
    line(232);
    const ready = op === 'tru' ? s.done : step >= 1;
    row(272, ready ? String(s.rawH) : '?', ready ? String(s.rawM) : '?', COL.ink);
    if (s.done && s.rawM >= 60) {
      txt(p, `${s.rawM} phút = ${Math.floor(s.rawM / 60)} giờ${s.rawM % 60 ? ` ${s.rawM % 60} phút` : ''}`, 275, 318, { size: 20, col: COL.restText });
      row(360, String(s.h), String(s.m), COL.ink);
    }
  }

  drawMinutes(p, s);
  caption(p, captionOf(s, step));
  if (s.done) txt(p, `Kết quả: ${s.h > 0 ? `${s.h} giờ ` : ''}${s.m > 0 || s.h === 0 ? `${s.m} phút` : ''}`, 400, 440, { size: 25 });
}

/** Bên phải: các phút xếp thành khối 60 ô, đủ khối là 1 giờ */
function drawMinutes(p: p5, s: TimeScene) {
  const r = s.h1 % s.k;
  let minutes: number;
  let label: string;
  if (s.op === 'chia') {
    minutes = r * 60 + s.m1;
    label = 'Số phút còn phải chia';
  } else if (s.op === 'tru') {
    minutes = s.m1 < s.m2 ? s.m1 + 60 : s.m1;
    label = 'Số phút để trừ';
  } else {
    minutes = s.rawM;
    label = 'Số phút tính được';
  }
  const cell = 14;
  const x0 = 520;
  const y0 = 106;
  txt(p, label, x0, 84, { size: 16, col: COL.muted, align: 'left' });
  const k = clamp01(s.t);
  const shown = Math.floor(minutes * k + 1e-9);
  const blocks = Math.max(1, Math.ceil(minutes / 60));
  const small = blocks > 3;
  const c = small ? 11 : cell;
  for (let b = 0; b < blocks; b++) {
    const bx = small ? x0 + (b % 2) * (c * 10 + 16) : x0;
    const by = small ? y0 + Math.floor(b / 2) * (c * 6 + 26) : y0 + b * (c * 6 + 12);
    const full = shown >= (b + 1) * 60;
    for (let i = 0; i < 60; i++) {
      const on = b * 60 + i < shown;
      p.stroke('#D5DDEC');
      p.strokeWeight(1);
      p.fill(on ? (full ? '#CFC6F2' : '#F9D9A8') : '#FFFFFF');
      p.rect(bx + (i % 10) * c, by + Math.floor(i / 10) * c, c, c);
    }
    if (full) txt(p, small ? '1 giờ' : '60 phút = 1 giờ', small ? bx + c * 5 : bx + c * 10 + 12, by + c * 3, { size: 15, col: COL.ink, align: small ? 'center' : 'left' });
    else if (!small && b * 60 < shown) txt(p, `${shown - b * 60} phút`, bx + c * 10 + 12, by + c * 3, { size: 15, col: COL.restText, align: 'left' });
  }
}

function captionOf(s: TimeScene, step: number): string {
  if (s.t === 0) return s.op === 'chia' ? 'Chia lần lượt từ đơn vị lớn đến đơn vị bé' : 'Đặt giờ thẳng cột giờ, phút thẳng cột phút';
  switch (s.op) {
    case 'cong':
    case 'nhan':
      if (step < 1) return s.op === 'cong' ? 'Cộng theo từng cột' : `Nhân từng cột với ${s.k}`;
      return s.rawM >= 60 ? 'Số phút từ 60 trở lên thì đổi ra giờ' : 'Số phút bé hơn 60 nên không cần đổi';
    case 'tru':
      if (step < 1) return s.m1 < s.m2 ? `${s.m1} phút không trừ được ${s.m2} phút: đổi 1 giờ thành 60 phút` : 'Số phút trừ được, không cần đổi';
      return 'Trừ theo từng cột';
    case 'chia':
      if (step < 1) return `Chia số giờ trước: ${s.h1} giờ chia ${s.k}`;
      return s.h1 % s.k > 0 ? 'Đổi số giờ còn dư ra phút rồi chia tiếp' : 'Chia tiếp số phút';
  }
}
