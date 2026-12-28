import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Âm /æ/, /ɑː/ và /e/';

export const RULES: RuleItem[] = [
  { term: '/æ/', text: 'miệng mở rộng sang hai bên, đọc ngắn: hand, map, traffic' },
  { term: '/ɑː/', text: 'miệng mở to, đọc dài: park, craft, heart' },
  { term: '/e/', text: 'miệng mở vừa, đọc ngắn: help, bread, any' },
  { term: 'Chú ý', text: 'cùng một chữ cái có thể đọc khác nhau, nên phải dựa vào phiên âm' },
];
