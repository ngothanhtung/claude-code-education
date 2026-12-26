import type { Params } from './Lesson';

/** Bài tập 1…5 – Biểu đồ hình quạt tròn. p1…p3 là phần trăm ba môn đầu, môn thứ tư là phần còn lại; ask: môn được hỏi (0…3) */
export const EXERCISES: Params[] = [
  { form: 'doc', total: 40, p: [40, 25, 20], ask: 0 },
  { form: 'thieu', total: 40, p: [35, 30, 15], ask: 3 },
  { form: 'doc', total: 200, p: [45, 10, 30], ask: 2 },
  { form: 'doc', total: 120, p: [25, 35, 15], ask: 1 },
  { form: 'thieu', total: 160, p: [50, 20, 5], ask: 3 },
];
