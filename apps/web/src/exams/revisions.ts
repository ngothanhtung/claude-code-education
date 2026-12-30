import { EXAMS, examKey } from '@/lib/exams';
import { revision } from '@/lib/quiz';
import { examData } from './index';

/** Mã nội dung hiện tại của mọi đề, theo `examKey`. Chỉ Server Component dùng: gửi mã cho trình duyệt, không gửi đề */
export const REVISIONS = Object.fromEntries(EXAMS.map((e) => [examKey(e), revision(examData(e))]));
