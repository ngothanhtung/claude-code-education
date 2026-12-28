import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Động từ khuyết thiếu trong câu điều kiện loại 1';

export const RULES: RuleItem[] = [
  { term: 'Câu điều kiện loại 1', text: 'If + S + V (hiện tại đơn), S + can, must, may, might, should + V' },
  { term: 'can', text: 'khả năng hoặc sự cho phép' },
  { term: 'should, must', text: 'should: lời khuyên; must: bắt buộc, rất cần thiết' },
  { term: 'may, might', text: 'điều có thể xảy ra, chưa chắc chắn' },
];
