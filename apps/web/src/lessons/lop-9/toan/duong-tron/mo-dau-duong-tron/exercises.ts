import type { Params } from './Lesson';

/** Bài tập 1…5 – "diem": vị trí của M(x; y) với đường tròn (O; R); "doi-xung": các điểm đối xứng của M trên đường tròn (O; OM) */
export const EXERCISES: Params[] = [
  { form: 'diem', R: 5, x: 3, y: 4 },
  { form: 'diem', R: 4, x: -4, y: 2 },
  { form: 'doi-xung', R: 5, x: 4, y: 3 },
  { form: 'diem', R: 5, x: 2, y: -4 },
  { form: 'doi-xung', R: 4, x: -2, y: 3 },
];
