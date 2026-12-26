import type { Params } from './Lesson';

/** Bài tập 1…5 – Nhân, chia nhẩm. `by` là số nhân hoặc số chia dạng 10^n (n âm: 0,1; 0,01; 0,001) */
export const EXERCISES: Params[] = [
  { op: 'nhan', value: '3.47', n: 1 },
  { op: 'chia', value: '52.6', n: 2 },
  { op: 'nhan', value: '1.8', n: 3 },
  { op: 'nhan', value: '46.5', n: -1 },
  { op: 'chia', value: '0.72', n: -2 },
];
