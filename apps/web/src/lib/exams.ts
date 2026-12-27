import { subjectHref, type SubjectId } from './lessons';

/**
 * Danh sách đề ôn tập cuối học kì (tên, thời gian, đường dẫn). Nội dung đề nằm ở src/exams, chỉ trang của đề mới tải.
 * URL: /lop/<số>/<môn>/on-tap và /lop/<số>/<môn>/on-tap/<slug>.
 */
export interface Exam {
  subject: SubjectId;
  slug: string;
  title: string;
  /** tên ngắn cho breadcrumb, sidebar */
  nav: string;
  scope: string;
  minutes: number;
}

const HK = (subject: SubjectId, minutes: number, one: string, two: string): Exam[] => [
  { subject, minutes, slug: 'hoc-ki-1', nav: 'Cuối học kì I', title: 'Ôn tập cuối học kì I', scope: one },
  { subject, minutes, slug: 'hoc-ki-2', nav: 'Cuối học kì II', title: 'Ôn tập cuối học kì II', scope: two },
];

export const EXAMS: Exam[] = [
  ...Array.from({ length: 36 }, (_, i): Exam => ({
    subject: 'toan-5',
    slug: `de-${i + 1}`,
    nav: `Đề ${i + 1}`,
    title: `Đề ${i + 1} – Ôn tập cuối học kì 1`,
    scope: '8 câu trắc nghiệm, 3 bài tự luận',
    minutes: 40,
  })),
  ...HK('toan-9', 60, 'Chương I đến V (Bài 1–17): hệ phương trình, bất phương trình, căn thức, hệ thức lượng, đường tròn',
    'Chương VI đến X (Bài 18–32): hàm số y = ax², phương trình bậc hai, thống kê, xác suất, hình khối'),
  ...HK('vat-ly-9', 45, 'Chương 1, 2 (Bài 2–10): năng lượng cơ học, ánh sáng',
    'Chương 3 đến 5 (Bài 11–17): điện, điện từ, năng lượng với cuộc sống'),
  ...HK('hoa-hoc-9', 45, 'Chương 6, 7 (Bài 18–25): kim loại, hợp chất hữu cơ, hydrocarbon và nguồn nhiên liệu',
    'Chương 8 đến 10 (Bài 26–35): ethylic alcohol, acetic acid, lipid, carbohydrate, protein, polymer, vỏ Trái Đất'),
  ...HK('sinh-hoc-9', 45, 'Chương 11 (Bài 36–41): di truyền học Mendel, cơ sở phân tử của hiện tượng di truyền',
    'Chương 12 đến 14 (Bài 42–51): nhiễm sắc thể, di truyền với đời sống, tiến hóa'),
];

/** Lời dẫn trang danh sách đề của môn */
export const REVIEW: Record<SubjectId, { title: string; intro: string; source?: string }> = {
  'toan-5': {
    title: '36 đề ôn tập cuối học kì 1',
    intro: 'Mỗi đề có 8 câu trắc nghiệm (4 điểm) máy chấm ngay và 3 bài tự luận (6 điểm) có lời giải để đối chiếu.',
    source: 'Nguồn: 36 đề hướng dẫn ôn tập, kiểm tra cuối kì môn Toán lớp 5, Tập 1 (tác giả Lê Thị Nương).',
  },
  'toan-9': { title: 'Ôn tập cuối học kì – Toán 9', intro: 'Hai đề trắc nghiệm, mỗi đề 24 câu với ba dạng: chọn đáp án đúng, đúng hay sai, trả lời ngắn.' },
  'vat-ly-9': { title: 'Ôn tập cuối học kì – Vật lý 9', intro: 'Hai đề trắc nghiệm, mỗi đề 24 câu với ba dạng: chọn đáp án đúng, đúng hay sai, trả lời ngắn.' },
  'hoa-hoc-9': { title: 'Ôn tập cuối học kì – Hóa học 9', intro: 'Hai đề trắc nghiệm, mỗi đề 24 câu với ba dạng: chọn đáp án đúng, đúng hay sai, trả lời ngắn.' },
  'sinh-hoc-9': { title: 'Ôn tập cuối học kì – Sinh học 9', intro: 'Hai đề trắc nghiệm, mỗi đề 24 câu với ba dạng: chọn đáp án đúng, đúng hay sai, trả lời ngắn.' },
};

export const examsOf = (subject: SubjectId) => EXAMS.filter((e) => e.subject === subject);
export const examBySlug = (subject: SubjectId, slug: string) => examsOf(subject).find((e) => e.slug === slug);
export const reviewHref = (subject: SubjectId) => `${subjectHref(subject)}/on-tap`;
export const examHref = (e: Exam) => `${reviewHref(e.subject)}/${e.slug}`;
export const examKey = (e: Pick<Exam, 'subject' | 'slug'>) => `simbook:on-tap:${e.subject}:${e.slug}`;
