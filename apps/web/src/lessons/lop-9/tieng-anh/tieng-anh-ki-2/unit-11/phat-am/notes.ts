import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Nhấn tất cả các từ trong câu';

export const RULES: RuleItem[] = [
  { term: 'Nhấn mọi từ', text: 'câu ngắn chỉ gồm các từ mang nội dung thì từ nào cũng được nhấn' },
  { term: 'Khi nào dùng', text: 'mệnh lệnh ngắn, lời cảnh báo, câu nói gọn: Don’t touch! Look out!' },
  { term: 'Trợ động từ phủ định', text: 'don’t, can’t, won’t luôn được nhấn' },
  { term: 'So với nhịp câu', text: 'nhấn mọi từ nên không có âm tiết nhẹ để lướt, câu nghe chậm và rõ' },
];
