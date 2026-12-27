import type { Exam } from '@/lib/exams';
import type { SubjectId } from '@/lib/lessons';
import type { ExamData } from '@/lib/quiz';
import toan5 from './toan-5.json';
import toan9hk1 from './toan-9-hk1';
import toan9hk2 from './toan-9-hk2';
import vatLy9hk1 from './vat-ly-9-hk1';
import vatLy9hk2 from './vat-ly-9-hk2';
import hoaHoc9hk1 from './hoa-hoc-9-hk1';
import hoaHoc9hk2 from './hoa-hoc-9-hk2';
import sinhHoc9hk1 from './sinh-hoc-9-hk1';
import sinhHoc9hk2 from './sinh-hoc-9-hk2';

/** Nội dung mọi đề. Chỉ import từ Server Component để trình duyệt không phải tải cả bộ đề. */
const HALF = { chon: 0.5, 'dung-sai': 0.5, dien: 0.5 };

const DATA: Record<SubjectId, Record<string, ExamData>> = {
  'toan-5': Object.fromEntries(
    Object.entries(toan5 as unknown as Record<string, Omit<ExamData, 'diem'>>).map(([slug, d]) => [slug, { ...d, diem: HALF }]),
  ),
  'toan-9': { 'hoc-ki-1': toan9hk1, 'hoc-ki-2': toan9hk2 },
  'vat-ly-9': { 'hoc-ki-1': vatLy9hk1, 'hoc-ki-2': vatLy9hk2 },
  'hoa-hoc-9': { 'hoc-ki-1': hoaHoc9hk1, 'hoc-ki-2': hoaHoc9hk2 },
  'sinh-hoc-9': { 'hoc-ki-1': sinhHoc9hk1, 'hoc-ki-2': sinhHoc9hk2 },
};

export const examData = (e: Exam): ExamData => DATA[e.subject][e.slug];
