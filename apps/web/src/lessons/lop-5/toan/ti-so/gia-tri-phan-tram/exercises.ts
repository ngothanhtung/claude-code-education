import type { Params } from './Lesson';

/** Bài tập 1…5 – Giá trị phần trăm. `total`: số học sinh (dạng "tim") hoặc giá tiền tính bằng nghìn đồng ("giamgia") */
export const EXERCISES: Params[] = [
  { form: 'tim', total: 300, p: 45 },
  { form: 'giamgia', total: 240, p: 25 },
  { form: 'tim', total: 500, p: 15 },
  { form: 'giamgia', total: 460, p: 30 },
  { form: 'tim', total: 200, p: 65 },
];
