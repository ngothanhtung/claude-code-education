import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Mệnh đề quan hệ xác định';

export const RULES: RuleItem[] = [
  { term: 'Mệnh đề quan hệ xác định', text: 'cho biết đang nói về ai, vật nào; bỏ đi thì câu không rõ nghĩa' },
  { term: 'Dấu phẩy', text: 'không có dấu phẩy trước và sau mệnh đề xác định' },
  { term: 'Dùng that', text: 'that thay được who, which trong mệnh đề xác định' },
  { term: 'Lược bỏ', text: 'bỏ được who, which, that khi nó là tân ngữ: the book (that) I bought' },
];
