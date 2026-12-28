import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Âm /h/ và /r/';

export const RULES: RuleItem[] = [
  { term: '/h/', text: 'đẩy hơi nhẹ từ cổ họng: health, habit, who' },
  { term: '/r/', text: 'cong lưỡi, không chạm vòm miệng: relax, stress' },
  { term: 'h câm', text: 'hour, honest, vehicle' },
  { term: 'r theo giọng Anh', text: 'chỉ đọc r khi sau nó là âm nguyên âm; work, park không đọc r' },
];
