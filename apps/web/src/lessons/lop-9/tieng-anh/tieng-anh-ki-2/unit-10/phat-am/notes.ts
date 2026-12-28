import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Nhịp của câu';

export const RULES: RuleItem[] = [
  { term: 'Nhịp câu', text: 'các âm tiết nhấn cách nhau những khoảng thời gian gần bằng nhau' },
  { term: 'Từ được nhấn', text: 'danh từ, động từ chính, tính từ, trạng từ, từ để hỏi' },
  { term: 'Từ đọc nhẹ', text: 'mạo từ, giới từ, đại từ, liên từ, trợ động từ: the, of, we, and, are' },
  { term: 'Giữ nhịp', text: 'giữa hai phách có nhiều âm tiết nhẹ thì đọc chúng nhanh hơn' },
];
