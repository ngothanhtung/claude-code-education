import type { CheckEntry, LogResult, TrialEntry, TrialQuestion } from '@simbook/types';
import type { Exam } from './exams';
import { fraction, marks, score, type Answer, type ExamData, type Question } from './quiz';
import type { Trial } from './trial';

const BLANK = 'chưa trả lời';

/** Câu trả lời bằng chữ như học sinh thấy, từng ý một: đề sửa về sau thì mục nhật ký cũ vẫn đọc đúng */
export function answerTexts(q: Question, a: Answer | undefined): CheckEntry['answers'] {
  const ok = marks(q, a);
  const list = Array.isArray(a) ? a : [];
  if (q.k === 'chon') return [{ text: `${'ABCD'[Number(a)]}. ${q.dap[Number(a)]}`, ok: ok[0] }];
  if (q.k === 'dung-sai') return q.y.map((_, i) => ({ text: `${'abcdefgh'[i]}) ${list[i] === true ? 'Đúng' : list[i] === false ? 'Sai' : BLANK}`, ok: ok[i] }));
  return q.o.map((o, i) => {
    const typed = String(list[i] ?? '').trim().slice(0, 200);
    return { text: [o.nhan, typed || BLANK, typed && o.donVi].filter(Boolean).join(' '), ok: ok[i] };
  });
}

export function resultOf(q: Question, a: Answer | undefined): LogResult {
  const f = fraction(q, a);
  return f === 1 ? 'dung' : f > 0 ? 'mot-phan' : 'sai';
}

/** Mục nhật ký của một câu vừa kiểm tra */
export function checkEntry(account: string, exam: Exam, revision: string, index: number, q: Question, a: Answer | undefined): CheckEntry {
  return {
    account, kind: 'luyen-de', subject: exam.subject, exam: exam.slug, revision,
    question: index + 1, result: resultOf(q, a), answers: answerTexts(q, a), doneAt: new Date().toISOString(),
  };
}

/** Không ý nào có câu trả lời */
const isBlank = (a: Answer | undefined) =>
  a === undefined || (Array.isArray(a) && (a as (string | boolean | null)[]).every((x) => x === null || x === undefined || (typeof x === 'string' && !x.trim())));

const trialQuestion = (q: Question, a: Answer | undefined): TrialQuestion =>
  (isBlank(a) ? { result: 'chua-tra-loi', answers: [] } : { result: resultOf(q, a), answers: answerTexts(q, a) });

/** Mục nhật ký của một lượt thi đã nộp */
export function trialEntry(account: string, exam: Exam, revision: string, data: ExamData, trial: Trial): TrialEntry {
  const { got, max } = score(data, trial.answers);
  return {
    account, kind: 'thi-thu', subject: exam.subject, exam: exam.slug, revision,
    startedAt: new Date(trial.start!).toISOString(), doneAt: new Date(trial.doneAt!).toISOString(),
    score: got, maxScore: max, essays: data.bai?.length ?? 0,
    questions: data.cau.map((q, i) => trialQuestion(q, trial.answers[i])),
  };
}
