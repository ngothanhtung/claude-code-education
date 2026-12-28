import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Từ để hỏi trước to V, cụm động từ';

export const RULES: RuleItem[] = [
  { term: 'Từ để hỏi trước to V', text: 'S + V + what, where, when, how, who, whether + to V' },
  { term: 'Ý nghĩa', text: 'nói về việc nên hoặc có thể làm: what to do nghĩa là nên làm gì' },
  { term: 'Không dùng why', text: 'không viết why to V' },
  { term: 'Cụm động từ', text: 'pass down, hand down (truyền lại), look after, take care of (chăm sóc), close down (đóng cửa), run out of (hết)' },
];
