import { describe, expect, it } from 'vitest';
import { expireTrial, startTrial, submitTrial, TRIAL } from './trial';

const at = (time: string) => Date.parse(`2026-12-01T${time}:00Z`);
const begun = startTrial('ma-1', 60, at('08:00'));

describe('Lượt thi thử', () => {
  it('US-007/AC-01: nộp bài thì lúc nộp là lúc bấm', () => {
    expect(submitTrial(begun, at('08:30'))).toMatchObject({ id: 'ma-1', done: true, start: at('08:00'), doneAt: at('08:30') });
  });

  it('US-007/AC-04, BR-007.3: mở lại sau khi hết giờ thì tự nộp, lúc nộp là lúc hết giờ', () => {
    expect(expireTrial(begun, at('11:00'))).toMatchObject({ done: true, doneAt: at('09:00') });
  });

  it('US-007/AC-06: còn giờ thì chưa nộp, mốc hết giờ không đổi', () => {
    expect(expireTrial(begun, at('08:40'))).toBe(begun);
    expect(begun.end).toBe(at('09:00'));
  });

  it('đúng lúc hết giờ thì nộp; bấm nộp muộn hơn thì vẫn tính lúc hết giờ', () => {
    expect(expireTrial(begun, at('09:00')).done).toBe(true);
    expect(submitTrial(begun, at('09:01')).doneAt).toBe(at('09:00'));
  });

  it('đã nộp thì không nộp lại; chưa bắt đầu thì không có gì để nộp', () => {
    const done = submitTrial(begun, at('08:30'));
    expect(submitTrial(done, at('08:50'))).toBe(done);
    expect(expireTrial(done, at('11:00'))).toBe(done);
    expect(expireTrial(TRIAL, at('11:00'))).toBe(TRIAL);
  });

  it('đồng hồ máy bị chỉnh lùi thì lúc nộp không sớm hơn lúc bắt đầu', () => {
    expect(submitTrial(begun, at('07:00')).doneAt).toBe(at('08:00'));
  });
});
