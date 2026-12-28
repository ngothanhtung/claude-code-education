/**
 * Khớp thời gian hai bản đọc cùng một câu (dynamic time warping trên MFCC, bước 10 ms).
 * Polly chỉ trả mốc từng từ cho giọng Neural; bản Generative lấy mốc bằng cách khớp với bản Neural. Cần ffmpeg.
 * Đo trên câu có mốc thật (khớp Amy với Brian, cùng Neural): lệch trung vị 20 ms, lớn nhất 95 ms.
 */
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const RATE = 16000;
const HOP = 160;
const WIN = 400;
const N = 512;
const MELS = 26;
const CEPS = 13;
const SLANT = 1.5;

async function samples(file: string): Promise<Float32Array> {
  const { stdout } = await run('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-'], { encoding: 'buffer', maxBuffer: 1 << 28 });
  return new Float32Array(new Uint8Array(stdout).buffer);
}

function fft(re: Float64Array, im: Float64Array) {
  for (let i = 1, j = 0; i < N; i++) {
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) [re[i], re[j], im[i], im[j]] = [re[j], re[i], im[j], im[i]];
  }
  for (let len = 2; len <= N; len <<= 1) {
    for (let k = 0; k < len / 2; k++) {
      const c = Math.cos((-2 * Math.PI * k) / len);
      const s = Math.sin((-2 * Math.PI * k) / len);
      for (let i = k; i < N; i += len) {
        const j = i + len / 2;
        const x = re[j] * c - im[j] * s;
        const y = re[j] * s + im[j] * c;
        re[j] = re[i] - x; im[j] = im[i] - y;
        re[i] += x; im[i] += y;
      }
    }
  }
}

const mel = (f: number) => 2595 * Math.log10(1 + f / 700);
const edges = Array.from({ length: MELS + 2 }, (_, i) => {
  const m = mel(60) + ((mel(7600) - mel(60)) * i) / (MELS + 1);
  return (700 * (10 ** (m / 2595) - 1) * N) / RATE;
});

/** MFCC từng khung, mỗi hệ số chuẩn hóa về trung bình 0, độ lệch 1 để bớt phụ thuộc giọng và âm lượng */
export async function features(file: string): Promise<Float64Array[]> {
  const x = await samples(file);
  const out: Float64Array[] = [];
  for (let at = 0; at + WIN <= x.length; at += HOP) {
    const re = new Float64Array(N);
    const im = new Float64Array(N);
    for (let i = 0; i < WIN; i++) re[i] = (x[at + i] - 0.97 * (x[at + i - 1] ?? 0)) * (0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (WIN - 1)));
    fft(re, im);
    const bands = Array.from({ length: MELS }, (_, m) => {
      let e = 0;
      for (let k = Math.ceil(edges[m]); k < edges[m + 2]; k++) {
        const w = k < edges[m + 1] ? (k - edges[m]) / (edges[m + 1] - edges[m]) : (edges[m + 2] - k) / (edges[m + 2] - edges[m + 1]);
        e += w * (re[k] ** 2 + im[k] ** 2);
      }
      return Math.log(e + 1e-6);
    });
    out.push(Float64Array.from({ length: CEPS }, (_, c) => bands.reduce((s, b, m) => s + b * Math.cos((Math.PI * c * (m + 0.5)) / MELS), 0)));
  }
  for (let c = 0; c < CEPS; c++) {
    const mean = out.reduce((s, f) => s + f[c], 0) / out.length;
    const sd = Math.sqrt(out.reduce((s, f) => s + (f[c] - mean) ** 2, 0) / out.length) || 1;
    // năng lượng (c = 0) nặng hơn: chỗ nghỉ là mốc chắc nhất
    for (const f of out) f[c] = ((f[c] - mean) / sd) * (c === 0 ? 4 : 1);
  }
  return out;
}

/** Đổi các mốc (ms) của bản `from` sang bản `to` */
export function warp(from: Float64Array[], to: Float64Array[], times: number[]): number[] {
  const n = from.length;
  const m = to.length;
  // đoạn văn dài cả phút: chỉ giữ hàng trước và hàng này của bảng chi phí
  let above = new Float64Array(m);
  let cost = new Float64Array(m);
  const step = new Uint8Array(n * m);
  for (let i = 0; i < n; i++) {
    [above, cost] = [cost, above];
    for (let j = 0; j < m; j++) {
      let d = 0;
      for (let c = 0; c < CEPS; c++) d += (from[i][c] - to[j][c]) ** 2;
      d = Math.sqrt(d);
      // đi chéo rẻ hơn đi ngang, dọc: nếu không, đường khớp dễ trôi lệch nửa giây
      const diag = i && j ? above[j - 1] : Infinity;
      const up = i ? above[j] + SLANT : Infinity;
      const left = j ? cost[j - 1] + SLANT : Infinity;
      const best = i || j ? Math.min(diag, up, left) : 0;
      cost[j] = best + d;
      step[i * m + j] = best === diag ? 0 : best === up ? 1 : 2;
    }
  }
  const first = new Int32Array(n).fill(m - 1);
  const last = new Int32Array(n);
  for (let i = n - 1, j = m - 1; i >= 0 && j >= 0; ) {
    first[i] = Math.min(first[i], j);
    last[i] = Math.max(last[i], j);
    if (!i && !j) break;
    const s = step[i * m + j];
    if (s !== 2) i--;
    if (s !== 1) j--;
  }
  return times.map((t) => {
    const i = Math.max(0, Math.min(n - 1, Math.round(t / 10)));
    return Math.round((first[i] + last[i]) / 2) * 10;
  });
}
