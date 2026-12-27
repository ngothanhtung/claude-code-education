import type { Params } from './Lesson';

/** Bài tập 1…5 – "tich": (ax + b)(cx + d) = 0; "mau": a/(x − c) = b/(x − d) */
export const EXERCISES: Params[] = [
  { form: 'tich', a: 1, b: -3, c: 2, d: 4 },
  { form: 'mau', a: 3, b: 1, c: 2, d: -2 },
  { form: 'tich', a: 2, b: -5, c: 3, d: 6 },
  { form: 'mau', a: 2, b: 5, c: 0, d: 3 },
  { form: 'tich', a: -1, b: 4, c: 2, d: 1 },
];
