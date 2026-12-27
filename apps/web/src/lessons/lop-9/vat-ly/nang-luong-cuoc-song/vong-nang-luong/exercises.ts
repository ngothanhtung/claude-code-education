import type { Params } from './Lesson';

/** Bài tập 1…5 – Vòng năng lượng trên Trái Đất. Năng lượng hóa thạch (SGK KHTN 9, Bài 16) */
export const EXERCISES: Params[] = [
  { form: 'mat-troi', S: 500, E: 400, hours: 5, eta: 1, fuel: 'than-da', m: 1000, H: 40 },
  { form: 'hoa-thach', S: 500, E: 400, hours: 5, eta: 1, fuel: 'than-da', m: 1000, H: 40 },
  { form: 'mat-troi', S: 1000, E: 600, hours: 6, eta: 2, fuel: 'dau', m: 500, H: 36 },
  { form: 'hoa-thach', S: 1000, E: 600, hours: 6, eta: 2, fuel: 'khi-dot', m: 900, H: 50 },
  { form: 'hoa-thach', S: 200, E: 500, hours: 8, eta: 1.5, fuel: 'dau', m: 500, H: 36 },
];
