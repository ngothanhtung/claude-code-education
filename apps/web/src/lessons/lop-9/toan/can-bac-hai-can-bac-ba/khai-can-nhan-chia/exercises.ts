import type { Params } from './Lesson';

/** Bài tập 1…5 – khai: √(p² × q²); nhan: √(kp²) × √(kq²); chia: √(kp²) : √(kq²) */
export const EXERCISES: Params[] = [
  { form: 'khai', p: 7, q: 4, k: 2 },
  { form: 'nhan', p: 2, q: 3, k: 2 },
  { form: 'chia', p: 6, q: 2, k: 3 },
  { form: 'nhan', p: 4, q: 1, k: 5 },
  { form: 'chia', p: 5, q: 4, k: 2 },
];
