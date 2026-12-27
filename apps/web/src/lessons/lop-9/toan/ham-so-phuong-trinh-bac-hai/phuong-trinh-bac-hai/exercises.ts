import type { Params } from './Lesson';

/** Bài tập 1…5 – ax² + bx + c = 0, giải bằng Δ hoặc Δ′ (b chẵn) */
export const EXERCISES: Params[] = [
  { form: 'delta', a: 1, b: -5, c: 6 },
  { form: 'delta', a: 2, b: 3, c: -2 },
  { form: 'thu-gon', a: 1, b: -4, c: 1 },
  { form: 'thu-gon', a: 1, b: 6, c: 9 },
  { form: 'delta', a: 1, b: 1, c: 3 },
];
