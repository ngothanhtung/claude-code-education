import type { Params } from './Lesson';

/** Bài tập 1…5 – Phân số thập phân. Dạng "nhan": a/b với b là ước của 10 hoặc 100; dạng "chia": (a × k)/(b × k). */
export const EXERCISES: Params[] = [
  { form: 'nhan', a: 3, b: 5, k: 2 },
  { form: 'nhan', a: 3, b: 4, k: 2 },
  { form: 'chia', a: 7, b: 10, k: 3 },
  { form: 'nhan', a: 9, b: 25, k: 2 },
  { form: 'chia', a: 23, b: 100, k: 4 },
];
