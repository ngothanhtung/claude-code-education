import { describe, expect, it } from 'vitest';
import { logEntrySchema } from '@simbook/types';
import { answerTexts, checkEntry, resultOf, trialEntry } from './exam-log';
import { EXAMS } from './exams';
import type { ExamData, Question } from './quiz';
import { startTrial, submitTrial } from './trial';

const tf: Question = { k: 'dung-sai', q: '', y: [{ t: 'a', d: true }, { t: 'b', d: false }] };

describe('Mục nhật ký của một câu', () => {
  it('US-006/AC-01: câu chọn đáp án ghi cả chữ cái và nội dung đã chọn', () => {
    const q: Question = { k: 'chon', q: '', dap: ['1', '$x = 2$', '3', '4'], dung: 0 };
    expect(answerTexts(q, 1)).toEqual([{ text: 'B. $x = 2$', ok: false }]);
    expect(resultOf(q, 1)).toBe('sai');
    expect(checkEntry('id', EXAMS[0], 'r', 3, q, 0)).toMatchObject({ account: 'id', exam: 'de-1', question: 4, result: 'dung' });
  });

  it('US-006/AC-07: đúng một phần, có câu trả lời của mọi ý', () => {
    expect(resultOf(tf, [true, true])).toBe('mot-phan');
    expect(answerTexts(tf, [true, true])).toEqual([{ text: 'a) Đúng', ok: true }, { text: 'b) Đúng', ok: false }]);
  });

  it('câu điền ghi chữ học sinh gõ kèm nhãn và đơn vị', () => {
    const q: Question = { k: 'dien', q: '', o: [{ nhan: 'S =', dap: '1,5', donVi: 'cm' }] };
    expect(answerTexts(q, [' 1.5 '])).toEqual([{ text: 'S = 1.5 cm', ok: true }]);
  });
});

describe('Mục nhật ký của một lượt thi thử', () => {
  const A = '01890a5d-ac96-774b-bcce-b302099a8057';
  const choice: Question = { k: 'chon', q: '', dap: ['1', '2', '3', '4'], dung: 0 };
  const fill: Question = { k: 'dien', q: '', o: [{ nhan: 'a)', dap: '1' }, { nhan: 'b)', dap: '2' }] };
  const data: ExamData = { cau: [choice, tf, fill, choice], diem: { chon: 0.5, 'dung-sai': 1, dien: 0.6 } };
  const t0 = Date.parse('2026-12-01T08:00:00Z');
  const make = (d: ExamData, answers: Parameters<typeof resultOf>[1][]) => {
    const t = { ...startTrial('ma', 60, t0), answers: Object.fromEntries(answers.flatMap((a, i) => (a === undefined ? [] : [[i, a]]))) };
    return trialEntry(A, EXAMS[0], 'r', d, submitTrial(t, t0 + 60_000));
  };

  it('US-007/AC-01: có điểm, lúc bắt đầu, lúc nộp và từng câu; API nhận được', () => {
    const e = make(data, [0, [true, true], ['1', '2'], 3]);
    expect(e).toMatchObject({
      account: A, kind: 'thi-thu', exam: 'de-1', score: 1.6, maxScore: 2.6, essays: 0,
      startedAt: '2026-12-01T08:00:00.000Z', doneAt: '2026-12-01T08:01:00.000Z',
    });
    expect(e.questions.map((q) => q.result)).toEqual(['dung', 'mot-phan', 'dung', 'sai']);
    expect(logEntrySchema.safeParse(e).success).toBe(true);
  });

  it('US-007/AC-02, BR-007.2: câu bỏ trống ghi "chưa trả lời", 0 điểm', () => {
    const e = make(data, [undefined, [null, null], ['', ' '], 0]);
    expect(e.questions.slice(0, 3)).toEqual(Array(3).fill({ result: 'chua-tra-loi', answers: [] }));
    expect(e.score).toBe(0.5);
    expect(logEntrySchema.safeParse(e).success).toBe(true);
  });

  it('câu mới trả lời một phần thì ý bỏ trống ghi "chưa trả lời", không ghi thành "Sai"', () => {
    const e = make(data, [0, [true, null], ['', '2'], 0]);
    expect(e.questions[1]).toEqual({ result: 'mot-phan', answers: [{ text: 'a) Đúng', ok: true }, { text: 'b) chưa trả lời', ok: false }] });
    expect(e.questions[2].answers[0]).toEqual({ text: 'a) chưa trả lời', ok: false });
  });

  it('US-007/AC-03, BR-007.1: đề có tự luận thì điểm chỉ tính câu máy chấm và ghi số bài không chấm', () => {
    const e = make({ cau: Array(8).fill(choice), bai: Array(3).fill({ q: '', giai: [] }), diem: data.diem }, Array(8).fill(0));
    expect(e).toMatchObject({ score: 4, maxScore: 4, essays: 3 });
  });
});
