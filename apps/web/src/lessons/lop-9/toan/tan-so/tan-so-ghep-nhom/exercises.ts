import type { Params } from './Lesson';

/** Bài tập 1…5 – ctx: bối cảnh và cách chia nhóm (CONTEXTS trong Lesson.tsx); m: tần số của năm nhóm */
export const EXERCISES: Params[] = [
  { form: 'tan-so', ctx: 0, m: [4, 9, 14, 8, 5] },
  { form: 'tuong-doi', ctx: 0, m: [5, 10, 12, 9, 4] },
  { form: 'tuong-doi', ctx: 1, m: [6, 12, 15, 11, 6] },
  { form: 'tan-so', ctx: 2, m: [3, 8, 10, 6, 3] },
  { form: 'tuong-doi', ctx: 2, m: [2, 5, 8, 4, 1] },
];
