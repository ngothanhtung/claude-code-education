import type p5 from 'p5';
import type { SortWord, Stage, StressWord, Tile, TileTone, readRhythm, readTunes } from '@/lib/english';
import { COL } from './colors';
import { TINT, arrowHead, caption, clamp01, ease, lerp } from './geometry';
import { txt, wrapText } from './primary';
import { W, drawPaper } from './scene';

/** Hình minh họa môn Tiếng Anh: thẻ chữ biến đổi từng bước, cột âm, trọng âm, nhịp câu, ngữ điệu */

const plainText = (s: string) => s.replace(/\*\*/g, '');

// ------------------------------------------------------------
// Câu biến đổi từng bước
// ------------------------------------------------------------
const SKIN: Record<TileTone, { fill: string; line: string; text: string }> = {
  plain: { fill: '#FFFFFF', line: COL.inkLine, text: COL.text },
  new: { fill: TINT.a, line: COL.a, text: COL.aText },
  clue: { fill: TINT.b, line: COL.b, text: COL.bText },
  drop: { fill: COL.track, line: COL.inkLine, text: COL.muted },
};

interface Box { x: number; y: number; w: number }
const AREA = { x: 40, w: W - 80, mid: 216 };

/** Xếp các thẻ thành hàng, căn giữa; câu dài thì thu nhỏ chữ để không quá 4 hàng */
function layout(p: p5, tiles: Tile[], size: number): { boxes: Box[]; rows: number } {
  p.textStyle(p.BOLD);
  p.textSize(size);
  const pad = size * 0.42;
  const gap = size * 0.3;
  const rows: { i: number; w: number }[][] = [[]];
  let used = 0;
  tiles.forEach((t, i) => {
    const w = (t.text.startsWith('____') ? size * 4 : p.textWidth(t.text)) + pad * 2;
    if (used && used + gap + w > AREA.w) {
      rows.push([]);
      used = 0;
    }
    rows[rows.length - 1].push({ i, w });
    used += (used ? gap : 0) + w;
  });
  const lead = size * 2.1;
  const boxes: Box[] = [];
  rows.forEach((row, r) => {
    const total = row.reduce((s, x) => s + x.w, 0) + gap * (row.length - 1);
    let x = W / 2 - total / 2;
    for (const c of row) {
      boxes[c.i] = { x, y: AREA.mid + (r - (rows.length - 1) / 2) * lead, w: c.w };
      x += c.w + gap;
    }
  });
  return { boxes, rows: rows.length };
}

function tile(p: p5, t: Tile, b: Box, size: number, k: number, text = t.text) {
  if (k <= 0.01) return;
  const h = size * 1.6;
  const s = SKIN[t.tone];
  const ctx = p.drawingContext as CanvasRenderingContext2D;
  ctx.save();
  ctx.globalAlpha = k;
  p.stroke(s.line);
  p.strokeWeight(t.tone === 'plain' ? 1.5 : 2.5);
  p.fill(s.fill);
  p.rect(b.x, b.y - h / 2, b.w, h, 8);
  if (text.startsWith('____')) {
    p.stroke(COL.ink);
    p.line(b.x + 12, b.y + size * 0.45, b.x + b.w - 12, b.y + size * 0.45);
    if (text.length > 4) txt(p, text.slice(4), b.x + b.w - 7, b.y, { size, col: s.text });
  } else {
    txt(p, text, b.x + b.w / 2, b.y, { size, col: s.text });
  }
  if (t.tone === 'drop') {
    p.stroke(COL.a);
    p.strokeWeight(3);
    p.line(b.x + 5, b.y, b.x + b.w - 5, b.y);
  }
  ctx.restore();
}

/** t = số bước đã xong; nửa đầu mỗi bước các thẻ chạy tới chỗ mới, nửa sau đứng yên để đọc lời giải thích */
export function drawSentence(p: p5, { stages, t }: { stages: Stage[]; t: number }) {
  drawPaper(p);
  const n = stages.length - 1;
  const at = Math.max(0, Math.ceil(t - 1e-9));
  const now = stages[at];
  const before = stages[at - 1];

  // cùng một cỡ chữ cho mọi bước để thẻ không phồng, xẹp khi chạy
  let size = 28;
  while (size > 18 && stages.some((s) => layout(p, s.tiles, size).rows > (size > 23 ? 3 : 4))) size -= 1;

  const cur = layout(p, now.tiles, size).boxes;
  if (!before) {
    now.tiles.forEach((x, i) => tile(p, x, cur[i], size, 1));
  } else {
    const u = ease(clamp01((t - at + 1) / 0.45));
    const old = layout(p, before.tiles, size).boxes;
    const kept = new Set(now.prev);
    before.tiles.forEach((x, i) => {
      if (!kept.has(i)) tile(p, x, { ...old[i], y: old[i].y + 26 * u }, size, 1 - u);
    });
    now.tiles.forEach((x, i) => {
      const j = now.prev[i];
      if (j < 0) {
        tile(p, x, { ...cur[i], y: cur[i].y - 26 * (1 - u) }, size, clamp01(u * 2 - 1));
        return;
      }
      const b = { x: lerp(old[j].x, cur[i].x, u), y: lerp(old[j].y, cur[i].y, u), w: lerp(old[j].w, cur[i].w, u) };
      tile(p, u < 0.5 ? before.tiles[j] : x, b, size, 1);
    });
  }

  caption(p, at === 0 ? 'Câu của đề bài' : `Bước ${at} trong ${n}`);
  for (let i = 0; i <= n; i++) {
    p.noStroke();
    p.fill(i <= at ? COL.ink : COL.inkLine);
    p.circle(W / 2 + (i - n / 2) * 20, 62, 9);
  }
  if (now.note) {
    p.noStroke();
    p.fill(255, 255, 255, 235);
    p.rect(40, 366, W - 80, 104, 10);
    p.textSize(19);
    p.textStyle(p.BOLD);
    const lines = Math.ceil(p.textWidth(plainText(now.note)) / (W - 130));
    wrapText(p, plainText(now.note), W / 2, 418 - (lines - 1) * 13.5, W - 120, { size: 19, col: COL.ink }, 1.42);
  }
}

// ------------------------------------------------------------
// Xếp từ vào cột âm
// ------------------------------------------------------------
/** Từ có phần gạch chân viết trong [ ] */
function marked(p: p5, mark: string, cx: number, y: number, size: number, col: string) {
  p.textSize(size);
  p.textStyle(p.BOLD);
  const parts = mark.split(/[[\]]/);
  let x = cx - p.textWidth(parts.join('')) / 2;
  parts.forEach((s, i) => {
    const w = p.textWidth(s);
    txt(p, s, x, y, { size, col: i % 2 ? COL.aText : col, align: 'left' });
    if (i % 2) {
      p.stroke(COL.a);
      p.strokeWeight(3);
      p.line(x, y + size * 0.58, x + w, y + size * 0.58);
    }
    x += w;
  });
}

export function drawSort(p: p5, { cols, words, t }: { cols: string[]; words: SortWord[]; t: number }) {
  drawPaper(p);
  caption(p, t === 0 ? 'Mỗi từ có phần gạch chân thuộc cột âm nào?' : 'Nghe âm của phần gạch chân rồi xếp vào cột');
  const cw = (W - 80 - (cols.length - 1) * 20) / cols.length;
  const colX = (c: number) => 40 + c * (cw + 20) + cw / 2;
  cols.forEach((c, i) => {
    p.stroke(COL.inkLine);
    p.strokeWeight(2);
    p.fill('#FFFFFF');
    p.rect(40 + i * (cw + 20), 176, cw, 300, 12);
    p.noStroke();
    p.fill(TINT.ink);
    p.rect(41 + i * (cw + 20), 177, cw - 2, 54, 11, 11, 0, 0);
    txt(p, c, colX(i), 204, { size: 30, col: COL.ink });
  });
  const slot = cols.map(() => 0);
  words.forEach((w, i) => {
    const u = ease(clamp01((t - i) / 0.55));
    const sx = 40 + ((i + 0.5) * (W - 80)) / words.length;
    const x = lerp(sx, colX(w.col), u);
    const y = lerp(112, 266 + slot[w.col] * 60, u);
    slot[w.col] += 1;
    p.textSize(22);
    p.textStyle(p.BOLD);
    const half = Math.max(p.textWidth(w.word) / 2 + 12, 40);
    p.stroke(u > 0.99 ? COL.b : COL.inkLine);
    p.strokeWeight(2);
    p.fill('#FFFFFF');
    p.rect(x - half, y - 24, half * 2, u > 0.99 ? 54 : 48, 8);
    marked(p, w.mark, x, u > 0.99 ? y - 7 : y, 22, COL.text);
    if (u > 0.99) txt(p, w.ipa, x, y + 18, { size: 14, col: COL.muted, bold: false });
  });
}

// ------------------------------------------------------------
// Trọng âm của từ
// ------------------------------------------------------------
export function drawStress(p: p5, { words, t }: { words: StressWord[]; t: number }) {
  drawPaper(p);
  caption(p, t === 0 ? 'Âm tiết nào được đọc mạnh hơn?' : 'Bong bóng to là âm tiết mang trọng âm');
  words.forEach((w, i) => {
    const y = 122 + i * 100;
    const u = ease(clamp01((t - i) / 0.6));
    p.textSize(26);
    p.textStyle(p.BOLD);
    const ws = w.syl.map((s) => Math.max(p.textWidth(s) + 14, 52));
    let x = 300 - ws.reduce((a, b) => a + b, 0) / 2;
    w.syl.forEach((s, k) => {
      const cx = x + ws[k] / 2;
      const hit = k === w.at;
      p.noStroke();
      p.fill(hit ? p.lerpColor(p.color(COL.inkLine), p.color(COL.a), u) : p.color(COL.inkLine));
      p.circle(cx, y - 26, hit ? 16 + 18 * u : 16 - 4 * u);
      txt(p, s, cx, y + 14, { size: 26, col: hit && u > 0.5 ? COL.aText : COL.text });
      if (k) {
        p.noStroke();
        p.fill(COL.muted);
        p.circle(x, y + 16, 4);
      }
      x += ws[k];
    });
    if (u > 0.6) {
      txt(p, `âm tiết thứ ${w.at + 1}`, 570, y + 2, { size: 18, col: COL.ink, align: 'left' });
      txt(p, w.ipa, 570, y + 26, { size: 15, col: COL.muted, bold: false, align: 'left' });
    }
    if (i) {
      p.stroke(COL.inkLine);
      p.strokeWeight(1);
      p.line(60, y - 56, W - 60, y - 56);
    }
  });
}

// ------------------------------------------------------------
// Nhịp câu: âm tiết nhấn rơi vào phách đều nhau
// ------------------------------------------------------------
export function drawRhythm(p: p5, { words, t }: { words: ReturnType<typeof readRhythm>; t: number }) {
  drawPaper(p);
  caption(p, t < 1 ? 'Tìm các âm tiết được nhấn' : 'Đọc theo phách: khoảng cách giữa các âm tiết nhấn gần bằng nhau');
  const u = ease(clamp01(t));
  let size = 30;
  const fit = () => {
    p.textSize(size);
    p.textStyle(p.BOLD);
    return words.reduce((s, w) => s + w.reduce((a, x) => a + p.textWidth(x.text), 0), 0) + (words.length - 1) * size * 0.45;
  };
  while (size > 17 && fit() > W - 90) size -= 1;
  let x = W / 2 - fit() / 2;
  const spots: { x: number; hit: boolean }[] = [];
  const y = 290;
  for (const w of words) {
    for (const s of w) {
      p.textSize(size);
      p.textStyle(p.BOLD);
      const sw = p.textWidth(s.text);
      const cx = x + sw / 2;
      spots.push({ x: cx, hit: s.hit });
      p.noStroke();
      p.fill(s.hit ? p.lerpColor(p.color(COL.inkLine), p.color(COL.a), u) : p.color(COL.inkLine));
      p.circle(cx, y - 46, s.hit ? 10 + 18 * u : 10);
      txt(p, s.text, x, y, { size, col: s.hit && u > 0.5 ? COL.aText : COL.text, align: 'left' });
      x += sw;
    }
    x += size * 0.45;
  }
  const beats = spots.filter((s) => s.hit);
  if (u >= 1) {
    beats.forEach((b, i) => {
      p.stroke(COL.inkLine);
      p.strokeWeight(2);
      p.line(b.x, y + 26, b.x, y + 74);
      txt(p, String(i + 1), b.x, y + 94, { size: 20, col: COL.ink });
    });
    txt(p, 'phách', 44, y + 124, { size: 16, col: COL.muted, align: 'left', bold: false });
  }
  if (t > 1) {
    // quả bóng nảy từ phách này sang phách kia trong những khoảng thời gian bằng nhau
    const f = Math.min((t - 1) * beats.length, beats.length - 1e-6);
    const i = Math.min(Math.floor(f), beats.length - 1);
    const next = beats[Math.min(i + 1, beats.length - 1)];
    const k = clamp01(f - i);
    p.noStroke();
    p.fill(COL.b);
    p.circle(lerp(beats[i].x, next.x, k), y - 86 - (next === beats[i] ? 0 : Math.sin(k * Math.PI) * 60), 22);
  }
}

// ------------------------------------------------------------
// Ngữ điệu cuối câu
// ------------------------------------------------------------
export function drawTunes(p: p5, { tunes, t }: { tunes: ReturnType<typeof readTunes>; t: number }) {
  drawPaper(p);
  caption(p, 'Cao độ của giọng ở cuối câu');
  const gap = 400 / tunes.length;
  tunes.forEach((s, i) => {
    const y = 60 + gap * (i + 0.5);
    let size = 26;
    p.textStyle(p.BOLD);
    p.textSize(size);
    while (p.textWidth(s.text) > W - 260 && size > 18) p.textSize(--size);
    const w = p.textWidth(s.text);
    const x0 = 60;
    txt(p, s.text, x0, y + 44, { size, align: 'left' });
    const u = clamp01(t - i);
    if (u <= 0) return;
    const col = s.up ? COL.a : COL.b;
    const height = (k: number) => (k < 0.7 ? 0 : (s.up ? -1 : 1) * 46 * ease((k - 0.7) / 0.3) * (s.up ? 1 : 0.8)) + (s.up ? 6 : -18);
    p.noFill();
    p.stroke(col);
    p.strokeWeight(5);
    p.beginShape();
    for (let k = 0; k <= u + 1e-9; k += 0.02) p.vertex(x0 + w * k, y - 8 + height(k));
    p.endShape();
    const a = Math.atan2(height(u) - height(u - 0.03), w * 0.03);
    arrowHead(p, x0 + w * u + 6 * Math.cos(a), y - 8 + height(u) + 6 * Math.sin(a), a, col, 17);
    if (u >= 1) txt(p, s.up ? 'lên giọng: để hỏi' : 'xuống giọng: để kể', Math.max(x0 + w + 26, 540), y + 6, { size: 18, col: s.up ? COL.aText : COL.bText, align: 'left' });
  });
}
