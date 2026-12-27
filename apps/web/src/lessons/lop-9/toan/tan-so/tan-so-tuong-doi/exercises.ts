import type { Params } from './Lesson';

/** Bài tập 1…5 – ctx: bối cảnh (CONTEXTS trong Lesson.tsx); m: tần số của năm giá trị */
export const EXERCISES: Params[] = [
  { form: 'tan-so', ctx: 0, m: [4, 7, 5, 3, 1] },
  { form: 'tuong-doi', ctx: 1, m: [6, 10, 12, 8, 4] },
  { form: 'tan-so', ctx: 2, m: [3, 6, 9, 5, 2] },
  { form: 'tuong-doi', ctx: 0, m: [3, 9, 6, 5, 2] },
  { form: 'tuong-doi', ctx: 2, m: [4, 8, 10, 6, 2] },
];
