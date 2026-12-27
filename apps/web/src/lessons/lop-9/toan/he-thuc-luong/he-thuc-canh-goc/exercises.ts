import type { Params } from './Lesson';

/** Bài tập 1…5 – thap: đứng cách chân tháp d (m), nhìn đỉnh dưới góc `goc`, mắt cao e (m); thang: thang dài L (m) tạo với mặt đất góc `goc` */
export const EXERCISES: Params[] = [
  { form: 'thap', d: 40, goc: 35, e: 1.6, L: 5 },
  { form: 'thang', d: 40, goc: 65, e: 1.6, L: 4 },
  { form: 'thap', d: 25, goc: 52, e: 1.5, L: 6 },
  { form: 'thang', d: 30, goc: 75, e: 1.6, L: 6 },
  { form: 'thap', d: 60, goc: 28, e: 1.7, L: 3 },
];
