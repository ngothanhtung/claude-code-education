import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Đại từ quan hệ which, who, whose';

export const RULES: RuleItem[] = [
  { term: 'who', text: 'thay cho người, làm chủ ngữ hoặc tân ngữ của mệnh đề' },
  { term: 'which', text: 'thay cho vật, sự việc hoặc con vật' },
  { term: 'whose', text: 'chỉ sự sở hữu, luôn có danh từ đứng ngay sau: the man whose car' },
  { term: 'Vị trí', text: 'đại từ quan hệ đứng ngay sau danh từ mà nó bổ nghĩa' },
];
