'use client';

import Link from 'next/link';
import { CheckIcon, XIcon } from 'lucide-react';
import Speak from '@/components/english/Speak';
import { Rich } from '@/components/Tex';
import { getLesson, lessonHref } from '@/lib/lessons';
import { blankOk, fraction, type Answer, type Figure, type Question } from '@/lib/quiz';
import Verdict, { praise } from './Verdict';

export const LETTER = ['A', 'B', 'C', 'D'];

/** Đoạn văn nhiều dòng, có công thức */
export function Lines({ text }: { text: string }) {
  return text.split('\n').map((l, i) => <p key={i}><Rich text={l} /></p>);
}

export function Figures({ list }: { list?: Figure[] }) {
  if (!list?.length) return null;
  return (
    <div className="quiz-figures">
      {list.map((f) => (
        // ảnh tĩnh nhỏ, đã nén sẵn: không cần next/image
        <img key={f.src} src={f.src} alt={f.alt} width={f.w} height={f.h} loading="lazy" />
      ))}
    </div>
  );
}

function Mark({ ok }: { ok: boolean }) {
  return ok
    ? <CheckIcon className="quiz-mark is-ok" aria-label="đúng" />
    : <XIcon className="quiz-mark is-bad" aria-label="sai" />;
}

/** Một câu trắc nghiệm. `graded`: hiện đáp án và khóa lựa chọn */
export default function QuestionView({ id, q, answer, graded, fresh, locked, onAnswer }: {
  id: string;
  q: Question;
  answer: Answer | undefined;
  graded: boolean;
  /** vừa bấm Kiểm tra (không phải xem lại) */
  fresh: boolean;
  locked: boolean;
  onAnswer: (a: Answer) => void;
}) {
  const list = Array.isArray(answer) ? answer : [];
  const f = graded ? fraction(q, answer) : 0;
  const parts = q.k === 'dung-sai' ? q.y.length : q.k === 'dien' ? q.o.length : 1;

  /** đổi một ý, giữ các ý khác */
  function put<T extends boolean | string>(i: number, v: T, n: number, empty: T | null) {
    const next = Array.from({ length: n }, (_, k) => (k === i ? v : ((list[k] ?? empty) as T | null)));
    onAnswer(next as Answer);
  }

  return (
    <div className="quiz-body">
      {q.doc && (
        <div className="quiz-doc" lang="en">
          <h3>{q.doc.ten}</h3>
          <Lines text={q.doc.doan.join('\n')} />
        </div>
      )}
      {q.nghe && (
        <div className="quiz-nghe">
          <Speak text={q.nghe} label="Nghe bài" />
          {graded && (
            <details>
              <summary>Lời bài nghe</summary>
              <dl lang="en">{q.nghe.map((l, i) => <div key={i}><dt>{l.who}</dt><dd>{l.text}</dd></div>)}</dl>
            </details>
          )}
        </div>
      )}
      <div className="quiz-q"><Lines text={q.q} /></div>
      <Figures list={q.hinh} />

      {q.k === 'chon' && (
        <div className={`quiz-options${q.dap.every((d) => d.length <= 28) ? ' is-short' : ''}`} role="group" aria-label="Các phương án">
          {q.dap.map((d, i) => {
            const state = graded ? (i === q.dung ? ' is-ok' : i === answer ? ' is-bad' : '') : '';
            return (
              <button key={i} type="button" className={`quiz-option${state}`} aria-pressed={answer === i} disabled={locked}
                onClick={() => onAnswer(i)}>
                <b>{LETTER[i]}</b>
                <span><Rich text={d} /></span>
                {state && <Mark ok={i === q.dung} />}
              </button>
            );
          })}
        </div>
      )}

      {q.k === 'dung-sai' && (
        <ol className="quiz-claims">
          {q.y.map((y, i) => (
            <li key={i}>
              <span className="quiz-claim-no">{'abcd'[i]})</span>
              <div className="quiz-claim-text">
                <p><Rich text={y.t} /></p>
                {graded && (
                  <p className="quiz-why">
                    <Mark ok={list[i] === y.d} />
                    <span><b>{y.d ? 'Đúng' : 'Sai'}</b></span>
                  </p>
                )}
              </div>
              <span className="quiz-tf" role="group" aria-label={`Ý ${'abcd'[i]}`}>
                {[true, false].map((v) => (
                  <button key={String(v)} type="button" aria-pressed={list[i] === v} disabled={locked}
                    onClick={() => put(i, v, q.y.length, null)}>
                    {v ? 'Đúng' : 'Sai'}
                  </button>
                ))}
              </span>
            </li>
          ))}
        </ol>
      )}

      {q.k === 'dien' && (
        <div className="quiz-blanks">
          {q.o.map((o, i) => {
            const val = (list[i] as string | undefined) ?? '';
            const ok = blankOk(o, val);
            return (
              <div key={i} className="quiz-blank">
                {o.chon ? (
                  <>
                    <span><Rich text={o.nhan ?? ''} /></span>
                    <span className="quiz-tf" role="group" aria-label={`Dấu cho ${o.nhan}`}>
                      {o.chon.map((c) => (
                        <button key={c} type="button" aria-pressed={val === c} disabled={locked} onClick={() => put(i, c, q.o.length, '')}>{c}</button>
                      ))}
                    </span>
                  </>
                ) : (
                  <>
                    <label htmlFor={`${id}-${i}`}><Rich text={o.nhan ?? 'Trả lời:'} /></label>
                    <input id={`${id}-${i}`} type="text" autoComplete="off" value={val}
                      {...(o.chu ? { lang: 'en', autoCapitalize: 'off', spellCheck: false } : {})} disabled={locked}
                      className={[o.chu && 'is-text', graded && (ok ? 'is-ok' : 'is-bad')].filter(Boolean).join(' ') || undefined}
                      onChange={(e) => put(i, e.target.value, q.o.length, '')} />
                    {o.donVi && <span className="quiz-unit"><Rich text={o.donVi} /></span>}
                  </>
                )}
                {graded && <Mark ok={ok} />}
                {graded && !ok && <span className="quiz-right">Đáp án: <b>{o.dap}{o.donVi && !o.chon ? <> <Rich text={o.donVi} /></> : null}</b></span>}
              </div>
            );
          })}
        </div>
      )}

      {graded && (
        <Verdict kind={f === 1 ? 'ok' : f > 0 ? 'half' : 'bad'} fresh={fresh}
          title={f === 1 ? praise(id + q.q)
            : f > 0 ? `Đúng ${Math.round(f * parts)}/${parts} ý, xem lại các ý còn lại.`
              : answer === undefined ? 'Chưa trả lời.' : 'Chưa đúng.'}>
          {q.k === 'chon' && f < 1 && <p>Đáp án đúng là <b>{LETTER[q.dung]}</b>.</p>}
          {q.bai && <p className="quiz-lesson">{f === 1 ? 'Bài học: ' : 'Ôn lại bài: '}<Link href={lessonHref(q.bai)}>{getLesson(q.bai).title}</Link></p>}
        </Verdict>
      )}
    </div>
  );
}
