import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Cụm âm /fl/ và /fr/';

export const RULES: RuleItem[] = [
  { term: '/fl/', text: 'răng trên chạm môi dưới, rồi đưa đầu lưỡi lên chân răng: flower, fly' },
  { term: '/fr/', text: 'răng trên chạm môi dưới, rồi cong lưỡi đọc r: free, fresh' },
  { term: 'Không chèn âm ơ', text: 'đọc liền hai phụ âm, không đọc thành phờ-lai' },
  { term: 'Nguyên âm theo sau', text: 'đọc đúng cụm phụ âm rồi mới tới nguyên âm' },
];
