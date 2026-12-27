import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, ease, formulaLine } from '@/lib/draw/geometry';
import { halo } from '@/lib/draw/math9';
import { txt } from '@/lib/draw/primary';
import { drawPaper } from '@/lib/draw/scene';
import { EARTH, EVENTS, EVENT_IDS, type EventId } from './events';

export interface ClockScene {
  /** mốc cần tìm */
  cur: EventId;
  /** mốc thứ hai (đo khoảng thời gian), hoặc null */
  to: EventId | null;
  t: number;
  started: boolean;
  done: boolean;
  /** chữ giữa đồng hồ khi xong (rỗng = không hiện) */
  time: string;
  result: string;
}

/** Lịch sử Trái Đất nén vào một ngày 24 giờ: 0 giờ ở đỉnh, quay theo chiều kim đồng hồ */
export function drawClock(p: p5, s: ClockScene) {
  drawPaper(p);
  const [cx, cy, R] = [250, 244, 150];
  const ang = (my: number) => -Math.PI / 2 + ((EARTH - my) / EARTH) * Math.PI * 2;
  const end = EVENTS[s.cur].my;
  const k = s.started ? ease(clamp01(s.t)) : 0;
  const now = s.to ? EARTH - k * (EARTH - EVENTS[s.to].my) : EARTH - k * (EARTH - end);
  p.noStroke();
  p.fill('#FFFFFF');
  p.circle(cx, cy, R * 2);
  // phần thời gian đã trôi qua, tô theo dạng sống mới nhất
  const stops = [EARTH, ...EVENT_IDS.map((id) => EVENTS[id].my), 0];
  const cols = ['#C9CED9', ...EVENT_IDS.map((id) => EVENTS[id].col)];
  for (let i = 0; i < cols.length; i++) {
    const [from, to] = [stops[i], Math.max(stops[i + 1], now)];
    if (to >= from) continue;
    p.fill(cols[i]);
    p.arc(cx, cy, R * 2, R * 2, ang(from), ang(to) + 0.004, p.PIE);
  }
  p.fill('#FFFFFF');
  p.circle(cx, cy, R * 1.24);
  p.noFill();
  p.stroke(COL.text);
  p.strokeWeight(2.5);
  p.circle(cx, cy, R * 2);
  for (let h = 0; h < 24; h++) {
    const a = -Math.PI / 2 + (h / 24) * Math.PI * 2;
    const r1 = R + (h % 6 === 0 ? 10 : 5);
    p.stroke(COL.text);
    p.strokeWeight(h % 6 === 0 ? 3 : 1.5);
    p.line(cx + R * Math.cos(a), cy + R * Math.sin(a), cx + r1 * Math.cos(a), cy + r1 * Math.sin(a));
    if (h % 3 === 0) txt(p, h === 0 ? '0 h (24 h)' : `${h} h`, cx + (R + 27) * Math.cos(a), cy + (R + (h % 12 === 0 ? 20 : 27)) * Math.sin(a), { size: 14, col: COL.muted });
  }
  const a = ang(now);
  p.stroke(COL.ink);
  p.strokeWeight(5);
  p.line(cx, cy, cx + (R - 8) * Math.cos(a), cy + (R - 8) * Math.sin(a));
  p.noStroke();
  p.fill(COL.ink);
  p.circle(cx, cy, 16);
  if (s.to && k > 0 && now < end) {
    // cung của khoảng thời gian cần tính
    p.noFill();
    p.stroke(COL.a);
    p.strokeWeight(9);
    p.arc(cx, cy, R * 1.36, R * 1.36, ang(end), ang(now));
  }
  if (s.done && s.time) halo(p, s.time, cx, cy + 46, { size: 21, col: COL.ink });
  // bảng các mốc
  txt(p, 'Mốc thời gian (triệu năm trước)', 470, 80, { size: 16, col: COL.ink, align: 'left' });
  EVENT_IDS.forEach((id, i) => {
    const e = EVENTS[id];
    const y = 116 + i * 40;
    const hot = id === s.cur || id === s.to;
    if (hot) {
      p.noStroke();
      p.fill(COL.mark);
      p.rect(458, y - 18, 326, 36, 6);
    }
    const passed = now <= e.my && s.started;
    p.stroke(e.col);
    p.strokeWeight(3);
    p.fill(passed ? e.col : '#FFFFFF');
    p.circle(478, y, 18);
    txt(p, e.short, 498, y, { size: 16, align: 'left' });
    txt(p, String(e.my).replace('.', ',').replace(/^(\d)(\d{3})$/, '$1 $2'), 772, y, { size: 16, col: COL.muted, align: 'right' });
  });
  caption(p, !s.started ? 'Nén 4 600 triệu năm lịch sử Trái Đất vào một ngày 24 giờ' : s.done ? (s.to ? 'Cung đỏ là khoảng thời gian giữa hai mốc' : 'Thời điểm tương ứng trên đồng hồ 24 giờ') : 'Kim quay từ lúc Trái Đất hình thành', 32);
  if (s.done) formulaLine(p, s.result, 462);
}
