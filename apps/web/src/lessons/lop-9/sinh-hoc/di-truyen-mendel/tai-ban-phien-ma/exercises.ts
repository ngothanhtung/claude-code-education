import type { Params } from './Lesson';

/** Bài tập 1…5 – Tái bản DNA và phiên mã tạo RNA (SGK KHTN 9, Bài 39) */
export const EXERCISES: Params[] = [
  { form: 'phien-ma', seq: 'TACGGCATT', N: 3000, k: 2 },
  { form: 'tai-ban', seq: 'TACGGCATT', N: 3000, k: 2 },
  { form: 'phien-ma', seq: 'CGATTACGA', N: 2400, k: 3 },
  { form: 'tai-ban', seq: 'CGATTACGA', N: 2400, k: 3 },
  { form: 'tai-ban', seq: 'AATCGTCCGA', N: 1800, k: 4 },
];
