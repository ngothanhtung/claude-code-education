import { termSlug, type Exam } from '@/lib/exams';
import type { SubjectId } from '@/lib/lessons';
import { answerKey, type Essay, type ExamData, type Method, type Question } from '@/lib/quiz';
import { METHODS, type MethodId } from './phuong-phap-5';
import { METHODS_9 } from './phuong-phap-9';
import toan5 from './toan-5.json';
import dapAn5 from './toan-5-dap-an.json';
import toan9hk1 from './toan-9-hk1';
import toan9hk2 from './toan-9-hk2';
import vatLy9hk1 from './vat-ly-9-hk1';
import vatLy9hk2 from './vat-ly-9-hk2';
import hoaHoc9hk1 from './hoa-hoc-9-hk1';
import hoaHoc9hk2 from './hoa-hoc-9-hk2';
import sinhHoc9hk1 from './sinh-hoc-9-hk1';
import sinhHoc9hk2 from './sinh-hoc-9-hk2';
import toan9Them1 from './lop-9/toan-hk1';
import toan9Them2 from './lop-9/toan-hk2';
import vatLy9Them1 from './lop-9/vat-ly-hk1';
import vatLy9Them2 from './lop-9/vat-ly-hk2';
import hoaHoc9Them1 from './lop-9/hoa-hoc-hk1';
import hoaHoc9Them2 from './lop-9/hoa-hoc-hk2';
import sinhHoc9Them1 from './lop-9/sinh-hoc-hk1';
import sinhHoc9Them2 from './lop-9/sinh-hoc-hk2';
import tiengAnh9hk1 from './lop-9/tieng-anh-hk1';
import tiengAnh9hk2 from './lop-9/tieng-anh-hk2';

/** Nội dung mọi đề. Chỉ import từ Server Component để trình duyệt không phải tải cả bộ đề. */
const HALF = { chon: 0.5, 'dung-sai': 0.5, dien: 0.5 };

/** Đề Toán 5 trong JSON: `pp` là mã phương pháp, có thể kèm ý: `"b:hinh-thang"` */
type Raw<T> = Omit<T, 'pp'> & { pp: string[] };
type RawExam = { cau: Raw<Question>[]; bai: Raw<Essay>[] };

const method = (ref: string): Method => {
  const [id, y] = ref.split(':').reverse();
  return { ...METHODS[id as MethodId], ...(y ? { y } : {}) };
};
const complete = <T,>(x: Raw<T>, da: string[]) => ({ ...x, pp: x.pp.map(method), da }) as T;
/** Đáp án theo file Word của tác giả: giữ ý và cách trình bày, chỉ sửa lỗi gõ và chỗ sai */
const DAP_AN: Record<string, { cau: string[][]; bai: string[][] }> = dapAn5;

/** Lớp 9: phương pháp giải lấy theo bài học của câu (Tiếng Anh: đề ghi sẵn theo dạng câu), đáp án sinh từ chính câu hỏi */
const lop9 = (hk1: ExamData[], hk2: ExamData[]): Record<string, ExamData> => {
  const full = (d: ExamData): ExamData => ({
    ...d,
    cau: d.cau.map((c) => {
      const pp = c.bai && METHODS_9[c.bai];
      return { ...(pp ? { pp: [pp] } : {}), ...c, da: answerKey(c) };
    }),
  });
  return Object.fromEntries([hk1, hk2].flatMap((list, t) => list.map((d, i) => [termSlug(t + 1, i + 1), full(d)])));
};

const DATA: Partial<Record<SubjectId, Record<string, ExamData>>> = {
  'toan-5': Object.fromEntries(
    Object.entries(toan5 as unknown as Record<string, RawExam>).map(([slug, d]) => [slug, {
      cau: d.cau.map((c, i) => complete<Question>(c, DAP_AN[slug].cau[i])),
      bai: d.bai.map((b, i) => complete<Essay>(b, DAP_AN[slug].bai[i])),
      diem: HALF,
    }]),
  ),
  'toan-9': lop9([toan9hk1, ...toan9Them1], [toan9hk2, ...toan9Them2]),
  'vat-ly-9': lop9([vatLy9hk1, ...vatLy9Them1], [vatLy9hk2, ...vatLy9Them2]),
  'hoa-hoc-9': lop9([hoaHoc9hk1, ...hoaHoc9Them1], [hoaHoc9hk2, ...hoaHoc9Them2]),
  'sinh-hoc-9': lop9([sinhHoc9hk1, ...sinhHoc9Them1], [sinhHoc9hk2, ...sinhHoc9Them2]),
  'tieng-anh-9': lop9(tiengAnh9hk1, tiengAnh9hk2),
};

export const examData = (e: Exam): ExamData => DATA[e.subject]![e.slug];
