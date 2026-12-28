import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Mệnh đề trạng ngữ chỉ nhượng bộ, kết quả, nguyên nhân';

export const RULES: RuleItem[] = [
  { term: 'Nhượng bộ', text: 'although, though, even though + S + V: mặc dù. Không dùng cùng but' },
  { term: 'Nguyên nhân', text: 'because, since, as + S + V: vì. Không dùng cùng so' },
  { term: 'Kết quả', text: 'S + V, so + S + V; so + tính từ + that + S + V: quá đến nỗi' },
  { term: 'Dấu phẩy', text: 'mệnh đề trạng ngữ đứng đầu câu thì có dấu phẩy ở sau' },
];
