import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'suggest, advise, recommend';

export const RULES: RuleItem[] = [
  { term: 'suggest, recommend', text: 'S + suggest, recommend + V-ing: đề nghị cùng làm hoặc khuyên làm' },
  { term: 'Mệnh đề với should', text: 'S + suggest, advise, recommend + (that) + S + should + V' },
  { term: 'advise', text: 'advise + V-ing, hoặc advise somebody + to V' },
  { term: 'Lưu ý', text: 'không viết suggest somebody to V' },
];
