import type { Params } from './Lesson';

/** Bài tập 1…5 – x là đáp số (m); vuon: chiều dài hơn chiều rộng k mét; loi-di: vườn a × b mét, lối đi rộng x mét bao quanh */
export const EXERCISES: Params[] = [
  { form: 'vuon', x: 12, k: 5, a: 20, b: 15 },
  { form: 'loi-di', x: 2, k: 4, a: 16, b: 10 },
  { form: 'vuon', x: 15, k: 8, a: 18, b: 12 },
  { form: 'loi-di', x: 1.5, k: 6, a: 12, b: 8 },
  { form: 'vuon', x: 20, k: 10, a: 24, b: 15 },
];
