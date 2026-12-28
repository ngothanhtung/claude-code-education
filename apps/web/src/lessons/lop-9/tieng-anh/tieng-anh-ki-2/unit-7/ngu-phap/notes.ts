import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Tường thuật câu hỏi Yes/No';

export const RULES: RuleItem[] = [
  { term: 'Tường thuật câu hỏi Yes/No', text: 'S + asked (somebody) + if, whether + S + V (lùi thì)' },
  { term: 'Trật tự từ', text: 'sau if, whether là trật tự câu kể: chủ ngữ đứng trước động từ' },
  { term: 'Lùi thì', text: 'do → did, bỏ trợ động từ: hiện tại → quá khứ; will → would; can → could' },
  { term: 'Từ chỉ thời gian', text: 'now → then, today → that day, tomorrow → the next day, here → there' },
];
