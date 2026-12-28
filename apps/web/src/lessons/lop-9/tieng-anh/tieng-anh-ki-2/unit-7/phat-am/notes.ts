import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Cụm âm /sl/ và /sn/';

export const RULES: RuleItem[] = [
  { term: '/sl/', text: 'đọc s rồi đưa đầu lưỡi lên chân răng, hơi thoát hai bên: slow, sleep' },
  { term: '/sn/', text: 'đọc s rồi đưa đầu lưỡi lên chân răng, hơi ra đường mũi: snow, snake' },
  { term: 'Không chèn âm', text: 'đọc liền s với l hoặc n, không đọc thành sờ-lô' },
  { term: 's câm', text: 'island, aisle' },
];
