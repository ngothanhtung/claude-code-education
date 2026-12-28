import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Trọng âm của từ có đuôi -ion và -ity';

export const RULES: RuleItem[] = [
  { term: 'Từ kết thúc bằng ion', text: 'trọng âm rơi vào âm tiết ngay trước ion: traDItion, popuLAtion' },
  { term: 'Từ kết thúc bằng ity', text: 'trọng âm rơi vào âm tiết ngay trước ity: aBIlity, comMUnity' },
  { term: 'tion và sion', text: 'tion đọc /ʃn/; sion đọc /ʃn/ (discussion) hoặc /ʒn/ (decision)' },
  { term: 'Cách làm', text: 'tìm đuôi, rồi lùi lại một âm tiết' },
];
