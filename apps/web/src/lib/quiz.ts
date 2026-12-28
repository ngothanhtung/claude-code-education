import type { LessonSlug } from './lessons';
import { plain } from './plain';
import type { Line } from './speech';

/**
 * Đề ôn tập cuối học kì: kiểu dữ liệu và cách chấm (thuần, không phụ thuộc React).
 * Chữ trong câu hỏi viết như Rich: có `$công thức$`, `**đậm**`, `<u>gạch chân</u>`, xuống dòng bằng \n.
 */
export interface Figure {
  src: string;
  alt: string;
  w: number;
  h: number;
}

/** Phương pháp giải: quy tắc chung của dạng bài. `y` = chỉ dùng cho ý a, b… của bài */
export interface Method { ten: string; cach: string; y?: string }

interface Base {
  q: string;
  /** bài học để ôn lại khi làm sai */
  bai?: LessonSlug;
  hinh?: Figure[];
  /** Tiếng Anh: bài đọc của câu, mỗi phần tử một đoạn */
  doc?: { ten: string; doan: string[] };
  /** Tiếng Anh: bài nghe của câu; lời chỉ hiện sau khi chấm */
  nghe?: (Line & { who: string })[];
  /** cách làm ngắn, hiện sau khi chấm */
  giai?: string;
  /** phương pháp giải, xem được như gợi ý khi luyện tập */
  pp?: Method[];
  /** đáp án theo bản của tác giả đề, mỗi phần tử một dòng */
  da?: string[];
}

/** Chọn một trong các phương án; `dung` là thứ tự (từ 0) của phương án đúng */
export interface ChoiceQuestion extends Base { k: 'chon'; dap: string[]; dung: number }
/** Các khẳng định đúng (`d: true`) hoặc sai, kèm lí do */
export interface TrueFalseQuestion extends Base { k: 'dung-sai'; y: { t: string; d: boolean; vi?: string }[] }
/** Ô cần điền: số (có đơn vị), hoặc chọn dấu khi có `chon`. `lech` = sai số cho phép;
 *  `chu` = trả lời bằng chữ, gồm mọi cách viết được chấm đúng */
export interface Blank { dap: string; chu?: string[]; donVi?: string; nhan?: string; chon?: string[]; lech?: number }
export interface FillQuestion extends Base { k: 'dien'; o: Blank[] }

export type Question = ChoiceQuestion | TrueFalseQuestion | FillQuestion;
export type QuestionKind = Question['k'];

/** Bài tự luận: học sinh làm ra giấy rồi so với lời giải */
export interface Essay { q: string; hinh?: Figure[]; pp?: Method[]; giai: string[]; da?: string[] }

export interface ExamData {
  cau: Question[];
  bai?: Essay[];
  /** điểm của một câu theo dạng; câu nhiều ý chia đều cho các ý */
  diem: Record<QuestionKind, number>;
}

/** Câu trả lời đang chọn: chỉ số phương án | đúng, sai từng ý | chữ trong từng ô */
export type Answer = number | (boolean | null)[] | string[];

export const KIND_NAME: Record<QuestionKind, string> = {
  chon: 'Chọn đáp án đúng',
  'dung-sai': 'Đúng hay sai',
  dien: 'Trả lời ngắn',
};

/** Các cách hiểu một số học sinh gõ: "1,5", "1.5", "1 050", "1.050", "−3", "2/5" */
export function readings(raw: string): number[] {
  const s = raw.replace(/[\s\u00a0]/g, '').replace(/[−–]/g, '-').replace(/\+$/, '');
  if (!s) return [];
  const frac = /^(-?\d+)\/(\d+)$/.exec(s);
  if (frac) return Number(frac[2]) ? [Number(frac[1]) / Number(frac[2])] : [];
  const out: number[] = [];
  const plain = s.replace(',', '.');
  if (/^-?(\d+\.?\d*|\.\d+)$/.test(plain)) out.push(Number(plain));
  // dấu chấm ngăn cách hàng nghìn: 15.300.000 hoặc 1.050,5
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) out.push(Number(s.replace(/\./g, '').replace(',', '.')));
  return out;
}

export function blankOk(b: Blank, raw: string | undefined): boolean {
  if (!raw) return false;
  if (b.chon) return raw === b.dap;
  if (b.chu) return b.chu.some((x) => plain(x) === plain(raw));
  const [want] = readings(b.dap);
  return readings(raw).some((x) => Math.abs(x - want) <= (b.lech ?? 0) + 1e-9);
}

/** Đáp án viết gọn từ chính câu hỏi (đề lớp 9; đề Toán 5 dùng đáp án của tác giả) */
export function answerKey(q: Question): string[] {
  if (q.k === 'chon') return [`${'ABCD'[q.dung]}. ${q.dap[q.dung]}`];
  if (q.k === 'dung-sai') return q.y.map((y, i) => `${'abcd'[i]}) ${y.d ? 'Đúng' : 'Sai'}`);
  return q.o.map((o) => `${o.nhan ? `${o.nhan} ` : ''}${o.dap}${o.donVi ? ` ${o.donVi}` : ''}`);
}

/** Đúng hay sai của từng ý trong câu */
export function marks(q: Question, a: Answer | undefined): boolean[] {
  if (q.k === 'chon') return [a === q.dung];
  const list = Array.isArray(a) ? a : [];
  if (q.k === 'dung-sai') return q.y.map((y, i) => list[i] === y.d);
  return q.o.map((o, i) => blankOk(o, list[i] as string | undefined));
}

/** Phần đã làm đúng, từ 0 đến 1 */
export function fraction(q: Question, a: Answer | undefined): number {
  const m = marks(q, a);
  return m.filter(Boolean).length / m.length;
}

/** Đã trả lời đủ mọi ý chưa */
export function isComplete(q: Question, a: Answer | undefined): boolean {
  if (q.k === 'chon') return typeof a === 'number';
  const n = q.k === 'dung-sai' ? q.y.length : q.o.length;
  if (!Array.isArray(a)) return false;
  return Array.from({ length: n }, (_, i) => a[i]).every((x) => (typeof x === 'string' ? x.trim() !== '' : typeof x === 'boolean'));
}

export function score(exam: ExamData, answers: Record<number, Answer>) {
  let got = 0;
  let max = 0;
  exam.cau.forEach((q, i) => {
    max += exam.diem[q.k];
    got += exam.diem[q.k] * fraction(q, answers[i]);
  });
  return { got: Math.round(got * 100) / 100, max: Math.round(max * 100) / 100 };
}

/**
 * Mã nội dung đề: đề sửa thì bỏ bài làm đã lưu, tránh đáp án cũ ghép vào câu mới.
 * Sửa phương pháp, cách làm, lí do không đổi câu hỏi nên không tính vào mã.
 */
export function revision(exam: ExamData): string {
  let h = 5381;
  const text = JSON.stringify(exam.cau, (k, v) => (k === 'pp' || k === 'giai' || k === 'vi' || k === 'da' ? undefined : v));
  for (const c of text) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return h.toString(36);
}

// ------------------------------------------------------------
// Soạn đề (lớp 9): viết phương án đúng ở đầu, `dethi` xáo thứ tự theo hạt giống cố định
// ------------------------------------------------------------
type Draft = Question;

export const chon = (bai: LessonSlug, q: string, dap: [string, string, string, string], giai: string): Draft =>
  ({ k: 'chon', bai, q, dap, dung: 0, giai });

export const dungSai = (bai: LessonSlug, q: string, y: [t: string, d: boolean, vi: string][]): Draft =>
  ({ k: 'dung-sai', bai, q, y: y.map(([t, d, vi]) => ({ t, d, vi })) });

export const ngan = (bai: LessonSlug, q: string, dap: string, donVi: string, giai: string, lech?: number): Draft =>
  ({ k: 'dien', bai, q, o: [{ dap, donVi, ...(lech ? { lech } : {}) }], giai });

/** Xáo phương án của các câu chọn: vị trí đáp án đúng rải đều A, B, C, D */
export function dethi(seed: number, cau: Draft[]): ExamData {
  let s = seed >>> 0 || 1;
  const rnd = (n: number) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return Math.floor((s / 2 ** 32) * n);
  };
  const shuffle = <T,>(a: T[]) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = rnd(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  let bag: number[] = [];
  const mixed = cau.map((c) => {
    if (c.k !== 'chon') return c;
    if (!bag.length) bag = shuffle([0, 1, 2, 3]);
    const at = bag.pop()!;
    const rest = shuffle(c.dap.slice(1));
    rest.splice(at, 0, c.dap[0]);
    return { ...c, dap: rest, dung: at };
  });
  return { cau: mixed, diem: { chon: 0.25, 'dung-sai': 1, dien: 0.6 } };
}
