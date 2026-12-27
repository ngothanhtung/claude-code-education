import type { Params } from './Lesson';

/** Bài tập 1…5 – Nghiệm của phương trình và hệ phương trình bậc nhất hai ẩn (phương trình thứ i: aᵢx + bᵢy = cᵢ) */
export const EXERCISES: Params[] = [
  { form: 'pt', a1: 2, b1: 1, c1: 5, a2: 1, b2: -1, c2: 1, x0: 1, y0: 3 },
  { form: 'he', a1: 1, b1: 1, c1: 4, a2: 2, b2: -1, c2: 5, x0: 3, y0: 1 },
  { form: 'he', a1: 1, b1: 2, c1: 4, a2: 3, b2: -1, c2: 1, x0: 2, y0: 1 },
  { form: 'pt', a1: 3, b1: -2, c1: 6, a2: 1, b2: 1, c2: 2, x0: 4, y0: 2 },
  { form: 'he', a1: 2, b1: 3, c1: -1, a2: 1, b2: -2, c2: -4, x0: -2, y0: 1 },
];
