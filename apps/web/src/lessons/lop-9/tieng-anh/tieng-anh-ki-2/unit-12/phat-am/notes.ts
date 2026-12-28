import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Ngữ điệu của câu kể dùng để hỏi';

export const RULES: RuleItem[] = [
  { term: 'Câu kể bình thường', text: 'xuống giọng ở cuối câu: You are a chef.' },
  { term: 'Câu kể dùng để hỏi', text: 'giữ trật tự câu kể nhưng lên giọng ở cuối câu: You are a chef?' },
  { term: 'Khi nào dùng', text: 'khi ngạc nhiên, hoặc muốn hỏi lại để chắc chắn' },
  { term: 'Khi viết', text: 'câu kể dùng để hỏi kết thúc bằng dấu chấm hỏi' },
];
