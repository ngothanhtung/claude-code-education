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
  /** học kì, để chia nhóm trong danh sách */
  term: 1 | 2;
  minutes: number;
}

/** Số đề mỗi học kì của một môn lớp 9 */
const PER_TERM = 5;
export const TERM_NAME = { 1: 'Học kì I', 2: 'Học kì II' } as const;

/** Đề 1 giữ địa chỉ cũ `hoc-ki-1`, `hoc-ki-2`; các đề sau là `hoc-ki-1-de-2`… */
export const termSlug = (term: number, no: number) => `hoc-ki-${term}${no > 1 ? `-de-${no}` : ''}`;

const HK = (subject: SubjectId, minutes: number, one: string, two: string): Exam[] =>
  ([1, 2] as const).flatMap((term) => Array.from({ length: PER_TERM }, (_, i): Exam => ({
    subject,
    minutes,
    term,
    slug: termSlug(term, i + 1),
    nav: `HK ${term === 1 ? 'I' : 'II'} – Đề ${i + 1}`,
    title: `Đề ${i + 1} – Ôn tập cuối ${term === 1 ? 'học kì I' : 'học kì II'}`,
    scope: term === 1 ? one : two,
  })));

export const EXAMS: Exam[] = [
  ...Array.from({ length: 36 }, (_, i): Exam => ({
    subject: 'toan-5',
    term: 1,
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
  ...HK('tieng-anh-9', 60, 'Unit 1 đến 6: phát âm, từ vựng, ngữ pháp, giao tiếp, đọc, nghe, viết',
    'Unit 7 đến 12: phát âm, từ vựng, ngữ pháp, giao tiếp, đọc, nghe, viết'),
];

/** Lời dẫn trang danh sách đề của môn */
export const REVIEW: Partial<Record<SubjectId, { title: string; intro: string; source?: string }>> = {
  'toan-5': {
    title: '36 đề ôn tập cuối học kì 1',
    intro: 'Mỗi đề có 8 câu trắc nghiệm (4 điểm) máy chấm ngay và 3 bài tự luận (6 điểm) có lời giải để đối chiếu.',
    source: 'Nguồn: 36 đề hướng dẫn ôn tập, kiểm tra cuối kì môn Toán lớp 5, Tập 1 (tác giả Lê Thị Nương).',
  },
  'toan-9': { title: '10 đề ôn tập cuối học kì', intro: 'Mỗi học kì có 5 đề trắc nghiệm. Mỗi đề 24 câu với ba dạng: chọn đáp án đúng, đúng hay sai, trả lời ngắn. Câu nào cũng có đáp án, cách giải và phương pháp giải.' },
  'vat-ly-9': { title: '10 đề ôn tập cuối học kì', intro: 'Mỗi học kì có 5 đề trắc nghiệm. Mỗi đề 24 câu với ba dạng: chọn đáp án đúng, đúng hay sai, trả lời ngắn. Câu nào cũng có đáp án, cách giải và phương pháp giải.' },
  'hoa-hoc-9': { title: '10 đề ôn tập cuối học kì', intro: 'Mỗi học kì có 5 đề trắc nghiệm. Mỗi đề 24 câu với ba dạng: chọn đáp án đúng, đúng hay sai, trả lời ngắn. Câu nào cũng có đáp án, cách giải và phương pháp giải.' },
  'sinh-hoc-9': { title: '10 đề ôn tập cuối học kì', intro: 'Mỗi học kì có 5 đề trắc nghiệm. Mỗi đề 24 câu với ba dạng: chọn đáp án đúng, đúng hay sai, trả lời ngắn. Câu nào cũng có đáp án, cách giải và phương pháp giải.' },
  'tieng-anh-9': { title: '10 đề ôn tập cuối học kì', intro: 'Mỗi học kì có 5 đề do SimBook soạn theo từ vựng và ngữ pháp của SGK. Mỗi đề 24 câu: chọn đáp án đúng, đúng hay sai, trả lời ngắn; có một bài đọc và một bài nghe. Câu nào cũng có đáp án, cách giải và phương pháp giải.' },
};

export const examsOf = (subject: SubjectId) => EXAMS.filter((e) => e.subject === subject);
export const examBySlug = (subject: SubjectId, slug: string) => examsOf(subject).find((e) => e.slug === slug);
export const reviewHref = (subject: SubjectId) => `${subjectHref(subject)}/on-tap`;
export const examHref = (e: Exam) => `${reviewHref(e.subject)}/${e.slug}`;
/** Nơi lưu bài đang làm trên máy; mỗi tài khoản và khách có bài riêng, để người dùng chung máy không thấy bài của nhau */
export const examKey = (e: Pick<Exam, 'subject' | 'slug'>, account?: string) =>
  `simbook:${account ? `${account}:` : ''}on-tap:${e.subject}:${e.slug}`;
