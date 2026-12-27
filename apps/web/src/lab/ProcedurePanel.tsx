'use client';

import { type FormEvent, useEffect, useState, useSyncExternalStore } from 'react';
import type { ProcedureStep, StepReport } from '@simbook/sim-core';
import { Rich } from '@/components/Tex';
import type { LabStore, SyncState } from './storage';

interface Props {
  steps: readonly ProcedureStep[];
  /** Chấm bước trên trạng thái hiện tại của bàn; việc chấm nằm ở Core */
  check: (step: ProcedureStep, answer?: number) => StepReport;
  /** Đổi mỗi khi bàn thay đổi, để kết quả kiểm tra cũ không còn hiện */
  state: unknown;
  /** Đưa bàn về ban đầu khi làm lại cả thí nghiệm */
  onRestart: () => void;
  /** Có thì tiến độ còn lại sau khi tải lại trang */
  store?: LabStore;
}

interface Progress {
  /** Mỗi bước đã đạt: số lần kiểm tra và đáp số đã nhập */
  done: { attempts: number; answer: string }[];
  /** Số lần chưa đạt ở bước đang làm */
  attempts: number;
}

const START: Progress = { done: [], attempts: 0 };

const ANSWER: Record<NonNullable<StepReport['answer']>, string | null> = {
  right: null,
  wrong: 'Đáp số chưa đúng.',
  missing: 'Hãy nhập đáp số là một số, ví dụ 0,5.',
  skipped: 'Bàn thí nghiệm chưa đạt yêu cầu nên chưa chấm đáp số.',
};

const SAVED: Record<SyncState, string> = {
  idle: 'Bài làm được lưu tự động.',
  saved: 'Đã lưu bài làm.',
  local: 'Bài làm được lưu trên máy này.',
  offline: 'Chưa kết nối được máy chủ. Bài đang lưu tạm trên máy này và sẽ được gửi sau.',
};
function SaveStatus({ store }: { store: LabStore }) {
  const state = useSyncExternalStore(store.subscribe, store.state, (): SyncState => 'idle');
  return <p className="procedure-saved">{SAVED[state]}</p>;
}

const parse = (text: string) => (/^\s*-?\d+([.,]\d+)?\s*$/.test(text) ? Number(text.replace(',', '.')) : undefined);

/** Quy trình thí nghiệm từng bước, dùng được cho mọi phòng thí nghiệm: làm, bấm kiểm tra, đạt thì sang bước sau */
export default function ProcedurePanel({ steps, check, state, onRestart, store }: Props) {
  const [{ done, attempts }, setProgress] = useState(START);
  const [text, setText] = useState('');
  const [last, setLast] = useState<{ report: StepReport; state: unknown } | null>(null);
  const report = last?.state === state ? last?.report : null;
  const finished = done.length === steps.length;
  const step = steps[done.length];

  useEffect(() => {
    const saved = store?.load<Progress>('steps');
    if (saved) setProgress(saved);
  }, [store]);
  const update = (next: Progress) => {
    setProgress(next);
    store?.save('steps', next);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = check(step, parse(text));
    if (!result.passed) {
      // Quên nhập đáp số không tính là một lần làm sai
      if (result.answer !== 'missing') update({ done, attempts: attempts + 1 });
      setLast({ report: result, state });
      return;
    }
    const answer = step.question ? `${text.trim().replace('.', ',')} ${step.question.unit}`.trim() : '';
    update({ done: [...done, { attempts: attempts + 1, answer }], attempts: 0 });
    setText('');
    setLast(null);
  };
  const restart = () => {
    update(START);
    setText('');
    setLast(null);
    onRestart();
  };

  return (
    <section className="control-panel procedure" aria-labelledby="lab-procedure">
      <div className="procedure-head">
        <h2 id="lab-procedure">Nhiệm vụ</h2>
        <span>{done.length}/{steps.length} bước</span>
      </div>
      <ol>
        {steps.map((s, i) => (
          <li key={s.title} className={i < done.length ? 'is-done' : i === done.length ? 'is-current' : undefined}
            aria-current={i === done.length ? 'step' : undefined}>
            <b>
              {s.title}
              {i < done.length && <span className="sr-only"> (đã đạt)</span>}
            </b>
            {done[i]?.answer && <span className="procedure-answer">{done[i].answer}</span>}
            {i === done.length && (
              <form onSubmit={submit} noValidate>
                <p><Rich text={s.text} /></p>
                {s.question && (
                  <label className="procedure-question">
                    <span>{s.question.prompt}</span>
                    <span className="procedure-input">
                      <input type="text" inputMode="decimal" autoComplete="off" value={text}
                        aria-invalid={report?.answer === 'wrong' || report?.answer === 'missing'}
                        onChange={(e) => { setText(e.target.value); setLast(null); }} />
                      {s.question.unit}
                    </span>
                  </label>
                )}
                <button className="btn btn-primary" type="submit">Kiểm tra</button>
              </form>
            )}
          </li>
        ))}
      </ol>
      <div role="status">
        {report && (
          <div className="procedure-report">
            {report.goals.length > 0 && (
              <ul>
                {report.goals.map((g) => (
                  <li key={g.label} className={g.met ? 'is-met' : 'is-missed'}>
                    <span className="sr-only">{g.met ? 'Đạt: ' : 'Chưa đạt: '}</span>{g.label}
                  </li>
                ))}
              </ul>
            )}
            {report.answer && ANSWER[report.answer] && <p>{ANSWER[report.answer]}</p>}
            {step?.hint && report.answer !== 'missing' && <p className="procedure-hint"><b>Gợi ý:</b> {step.hint}</p>}
          </div>
        )}
        {finished && (
          <p className="procedure-finish">
            Đã hoàn thành thí nghiệm. Đạt ngay lần kiểm tra đầu: {done.filter((d) => d.attempts === 1).length}/{steps.length} bước.
          </p>
        )}
      </div>
      {done.length > 0 && <button className="btn btn-secondary" type="button" onClick={restart}>Làm lại thí nghiệm</button>}
      {store && <SaveStatus store={store} />}
    </section>
  );
}
