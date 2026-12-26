import type { Assembly } from '@simbook/sim-core';

/** Bàn vẽ 800 × 500, linh kiện luôn nằm ngang và bám lưới 20 */
export const W = 800;
export const H = 500;
export const GRID = 20;
/** Nửa bề ngang linh kiện: đầu nối thứ nhất bên trái, thứ hai bên phải */
export const HALF = 40;

export interface Point {
  readonly x: number;
  readonly y: number;
}
export type Layout = Readonly<Record<string, Point>>;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const snap = (v: number) => Math.round(v / GRID) * GRID;

export const place = ({ x, y }: Point): Point => ({
  x: clamp(snap(x), HALF + GRID, W - HALF - GRID),
  y: clamp(snap(y), 60, H - 40),
});

/** Khoảng cách tối thiểu giữa hai linh kiện: đủ để dây đi lọt giữa hai đầu nối mà không chạm bên nào */
const CLEAR = { x: 120, y: 60 };

const isFree = (p: Point, others: readonly Point[]) =>
  others.every((o) => Math.abs(o.x - p.x) >= CLEAR.x || Math.abs(o.y - p.y) >= CLEAR.y);

/** Chỗ trống đầu tiên cho linh kiện mới: thử các ô thưa cho ngay hàng, hết thì dò từng ô lưới; null khi bàn đã kín */
export function freeSpot(others: readonly Point[]): Point | null {
  for (const [dx, dy] of [[120, 80], [GRID, GRID]]) {
    for (let y = 100; y <= H - 40; y += dy) {
      for (let x = 100; x <= W - HALF - GRID; x += dx) if (isFree({ x, y }, others)) return { x, y };
    }
  }
  return null;
}

/** Ô trống gần `to` nhất cho linh kiện đang ở `from`, để hai linh kiện không bao giờ chồng lên nhau */
export function settle(to: Point, from: Point, others: readonly Point[]): Point {
  const wanted = place(to);
  if (isFree(wanted, others)) return wanted;
  const distance = (p: Point) => Math.hypot(p.x - wanted.x, p.y - wanted.y);
  let best = from;
  for (const y of ROWS) {
    for (const x of COLUMNS) {
      const p = place({ x, y });
      if (distance(p) < distance(best) && isFree(p, others)) best = p;
    }
  }
  return best;
}

export interface Terminal extends Point {
  readonly end: string;
  /** Phía dây đi ra khỏi linh kiện: −1 bên trái, 1 bên phải */
  readonly side: number;
}

const range = (max: number) => Array.from({ length: max / GRID - 1 }, (_, i) => (i + 1) * GRID);
const COLUMNS = range(W);
const ROWS = range(H);

/** Các đường vuông góc có thể đi; dây luôn rời linh kiện ít nhất một ô rồi mới rẽ */
function candidates(a: Terminal, b: Terminal): Point[][] {
  const paths: Point[][] = [];
  if (a.y === b.y && a.side !== b.side && (b.x - a.x) * a.side >= 0) paths.push([a, b]);
  for (const x of COLUMNS) {
    if ((x - a.x) * a.side >= GRID && (x - b.x) * b.side >= GRID) paths.push([a, { x, y: a.y }, { x, y: b.y }, b]);
  }
  const [outA, outB] = [a.x + a.side * GRID, b.x + b.side * GRID];
  for (const y of ROWS) paths.push([a, { x: outA, y: a.y }, { x: outA, y }, { x: outB, y }, { x: outB, y: b.y }, b]);
  return paths;
}

type Segment = readonly [Point, Point];
const segments = (path: readonly Point[]): Segment[] => path.slice(1).map((q, i) => [path[i], q]);

/** Đoạn dây có đi qua thân hoặc đầu nối của linh kiện đặt tại c không */
const crosses = ([p, q]: Segment, c: Point, half: number) =>
  Math.max(p.x, q.x) > c.x - half && Math.min(p.x, q.x) < c.x + half &&
  Math.max(p.y, q.y) > c.y - 20 && Math.min(p.y, q.y) < c.y + 20;

/** Hai đoạn dây có nằm chồng lên nhau trên một đường thẳng không */
function overlaps([p, q]: Segment, [r, s]: Segment): boolean {
  const shared = (k: 'x' | 'y') => Math.min(Math.max(p[k], q[k]), Math.max(r[k], s[k])) - Math.max(Math.min(p[k], q[k]), Math.min(r[k], s[k]));
  if (p.y === q.y && r.y === s.y && p.y === r.y) return shared('x') > 0;
  return p.x === q.x && r.x === s.x && p.x === r.x && shared('y') > 0;
}

/**
 * Đi dây cho cả bàn. Dây đè lên đầu nối khác, hoặc chồng lên dây khác điểm nối, trông như đã nối dù mô hình không coi là nối;
 * vì vậy mỗi dây chọn đường ít phạm hai lỗi đó nhất, rồi mới tới ngắn và ít gấp khúc.
 */
export function routeAll(connections: Assembly['connections'], terminals: readonly Terminal[], layout: Layout): Map<string, Point[]> {
  const at = new Map(terminals.map((t) => [t.end, t]));
  // Các đầu nối thông nhau bằng dây có chung một điểm nối
  const net = new Map(terminals.map((t) => [t.end, t.end]));
  for (const { from, to } of connections) {
    const [old, kept] = [net.get(from), net.get(to)!];
    for (const [end, n] of net) if (n === old) net.set(end, kept);
  }
  const parts = [...new Set(terminals.map((t) => t.end.split('.')[0]))];
  const drawn: { net: string; segment: Segment }[] = [];
  const routes = new Map<string, Point[]>();
  for (const { id, from, to } of connections) {
    const [a, b] = [at.get(from)!, at.get(to)!];
    const own = new Set([from, to].map((end) => end.split('.')[0]));
    const others = drawn.filter((d) => d.net !== net.get(from));
    const middleX = (a.x + b.x) / 2;
    const cost = (path: Point[]) => {
      let sum = path.length * 30 + Math.abs(path[1].x - middleX) * 0.01;
      for (const s of segments(path)) {
        sum += Math.abs(s[0].x - s[1].x) + Math.abs(s[0].y - s[1].y);
        for (const c of parts) if (crosses(s, layout[c], own.has(c) ? HALF : HALF + 6)) sum += 2000;
        for (const o of others) if (overlaps(s, o.segment)) sum += 1000;
      }
      return sum;
    };
    let best: Point[] = [a, b];
    let least = Infinity;
    for (const path of candidates(a, b)) {
      const c = cost(path);
      if (c < least) [best, least] = [path, c];
    }
    routes.set(id, best);
    drawn.push(...segments(best).map((segment) => ({ net: net.get(from)!, segment })));
  }
  return routes;
}

/** Giữa đoạn dài nhất và góc của đoạn đó, để đặt mũi tên chiều dòng điện */
export function middle(points: readonly Point[]): Point & { angle: number } {
  let best = { x: points[0].x, y: points[0].y, angle: 0, length: -1 };
  for (let i = 1; i < points.length; i++) {
    const [p, q] = [points[i - 1], points[i]];
    const length = Math.hypot(q.x - p.x, q.y - p.y);
    if (length > best.length) {
      best = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, angle: (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI, length };
    }
  }
  return best;
}

/** Số giây để hạt mang điện đi hết một ô lưới: dòng càng lớn đi càng nhanh, chặn hai đầu cho mắt theo kịp */
export const flowPeriod = (current: number) => clamp(0.5 / Math.abs(current), 0.25, 4);
