import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Mệnh đề quan hệ không xác định';

export const RULES: RuleItem[] = [
  { term: 'Mệnh đề quan hệ không xác định', text: 'bổ sung thông tin cho danh từ đã rõ; bỏ đi câu vẫn đủ nghĩa' },
  { term: 'Dấu phẩy', text: 'luôn có dấu phẩy ngăn cách mệnh đề với phần còn lại' },
  { term: 'Không dùng that', text: 'chỉ dùng who, which, whose; không lược bỏ đại từ' },
  { term: 'Danh từ đã rõ', text: 'tên riêng, my, his, this, that, vật duy nhất: Ha Noi, my father, the Sun' },
];
