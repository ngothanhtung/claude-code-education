import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Trọng âm của từ có đuôi -ic và -ious';

export const RULES: RuleItem[] = [
  { term: 'Từ kết thúc bằng ic', text: 'trọng âm rơi vào âm tiết ngay trước ic: roMANtic, hisTOric' },
  { term: 'Từ kết thúc bằng ious', text: 'trọng âm rơi vào âm tiết ngay trước ious: deLIcious, VArious' },
  { term: 'Từ hai âm tiết', text: 'âm tiết trước đuôi chính là âm tiết đầu: PUBlic, TRAffic' },
  { term: 'Cách làm', text: 'tìm đuôi, rồi lùi lại một âm tiết' },
];
