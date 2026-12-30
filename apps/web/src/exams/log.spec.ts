import { logEntrySchema } from '@simbook/types';
import { describe, expect, it } from 'vitest';
import { trialEntry } from '@/lib/exam-log';
import { EXAMS } from '@/lib/exams';
import type { Answer, Question } from '@/lib/quiz';
import { startTrial, submitTrial } from '@/lib/trial';
import { examData } from '.';

const right = (q: Question): Answer => (q.k === 'chon' ? q.dung : q.k === 'dung-sai' ? q.y.map((y) => y.d) : q.o.map((o) => o.dap));
const wrong = (q: Question): Answer => (q.k === 'chon' ? (q.dung + 1) % q.dap.length : q.k === 'dung-sai' ? q.y.map((y) => !y.d) : q.o.map(() => '?'));

describe('Mọi đề thật', () => {
  it.each(EXAMS.map((e) => [`${e.subject} ${e.slug}`, e] as const))('%s: lượt thi ghi được vào nhật ký, điểm đúng', (_, exam) => {
    const data = examData(exam);
    const run = (pick?: (q: Question) => Answer) => {
      const answers = pick ? Object.fromEntries(data.cau.map((q, i) => [i, pick(q)])) : {};
      const e = trialEntry('01890a5d-ac96-774b-bcce-b302099a8057', exam, 'x', data, submitTrial({ ...startTrial('ma', exam.minutes, 0), answers }, 1000));
      const parsed = logEntrySchema.safeParse(e);
      expect(parsed.error?.issues ?? []).toEqual([]);
      return e;
    };
    const max = exam.subject === 'toan-5' ? 4 : 10;
    const full = run(right);
    expect(full).toMatchObject({ score: max, maxScore: max, essays: exam.subject === 'toan-5' ? 3 : 0 });
    expect(full.questions.every((q) => q.result === 'dung')).toBe(true);
    expect(run(wrong).score).toBe(0);
    expect(run().questions.every((q) => q.result === 'chua-tra-loi')).toBe(true);
  });
});
