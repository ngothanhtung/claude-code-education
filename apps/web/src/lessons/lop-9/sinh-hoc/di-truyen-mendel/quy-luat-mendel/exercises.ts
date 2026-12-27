import type { Params } from './Lesson';

/** Bài tập 1…5 – Các quy luật di truyền của Mendel (SGK KHTN 9, Bài 37) */
export const EXERCISES: Params[] = [
  { form: 'mot-cap', trait: 'hoa', m: 1, f: 1, two: 'AaBb-AaBb', N: 160, D: 41, R: 39 },
  { form: 'phan-tich', trait: 'hoa', m: 1, f: 0, two: 'AaBb-AaBb', N: 160, D: 41, R: 39 },
  { form: 'hai-cap', trait: 'hat', m: 1, f: 1, two: 'AaBb-AaBb', N: 320, D: 60, R: 0 },
  { form: 'phan-tich', trait: 'hat', m: 2, f: 0, two: 'AaBb-aabb', N: 240, D: 60, R: 0 },
  { form: 'hai-cap', trait: 'vo', m: 1, f: 0, two: 'AaBb-aabb', N: 240, D: 30, R: 32 },
];
