import type { Params } from './Lesson';

/** Bài tập 1…5 – "co-ban": ax + b (op) 0; "hai-ve": ax + b (op) cx + d */
export const EXERCISES: Params[] = [
  { form: 'co-ban', a: 2, b: -6, c: 1, d: 0, op: 'gt' },
  { form: 'co-ban', a: -3, b: 12, c: 1, d: 0, op: 'ge' },
  { form: 'hai-ve', a: 5, b: 3, c: 2, d: -9, op: 'lt' },
  { form: 'hai-ve', a: 1, b: 4, c: 3, d: -1, op: 'le' },
  { form: 'co-ban', a: 4, b: 10, c: 1, d: 0, op: 'lt' },
];
