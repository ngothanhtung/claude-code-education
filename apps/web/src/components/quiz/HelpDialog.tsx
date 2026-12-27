'use client';

import { Fragment, useEffect, useRef } from 'react';
import { XIcon } from 'lucide-react';
import { Rich } from '@/components/Tex';
import { datTinh } from '@/lib/dat-tinh';
import type { Essay, Method, Question } from '@/lib/quiz';
import DatTinh from './DatTinh';
import { LETTER, Lines } from './QuestionView';

export type HelpKind = 'da' | 'giai' | 'pp';
const TITLE: Record<HelpKind, string> = { da: 'Đáp án đúng', giai: 'Cách giải', pp: 'Phương pháp giải' };

/** Tấm trượt từ cạnh dưới màn hình, xem đáp án, cách giải của câu đang làm hoặc phương pháp chung. Mở là hiện, đóng bằng nút ×, Esc hoặc bấm ra ngoài */
export default function HelpDialog({ kind, name, q, essay, source, onClose }: {
  kind: HelpKind;
  name: string;
  q?: Question;
  essay?: Essay;
  source?: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    // không đóng khi dọn dẹp: sự kiện close đến trễ sẽ làm hộp thoại tắt ngay (React chạy hiệu ứng hai lần lúc dev)
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  // đóng qua thẻ dialog để trình duyệt trả con trỏ về nút vừa bấm
  const close = () => ref.current?.close();

  return (
    <dialog ref={ref} className="quiz-dialog" aria-labelledby="quiz-dialog-title" data-own-keys onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="quiz-dialog-in">
        <header>
          <h2 id="quiz-dialog-title">{TITLE[kind]} · {name}</h2>
          <button type="button" onClick={close} aria-label="Đóng"><XIcon /></button>
        </header>
        <div className="quiz-dialog-body" tabIndex={0} role="region" aria-labelledby="quiz-dialog-title">
          {kind === 'da' ? <Original lines={(q ?? essay)?.da ?? []} source={source} /> : kind === 'pp' ? <Methods list={q?.pp ?? essay?.pp ?? []} /> : q ? <Answered q={q} /> : essay && <Solved essay={essay} />}
        </div>
      </div>
    </dialog>
  );
}

/** Đáp án theo bản của tác giả đề */
function Original({ lines, source }: { lines: string[]; source?: string }) {
  return (
    <>
      {lines.map((l, i) => <p key={i} className={lines.length === 1 || /^Đáp số/.test(l) ? 'is-answer' : undefined}><Rich text={l} /></p>)}
      {source && <p className="quiz-note">{source}</p>}
    </>
  );
}

function Methods({ list }: { list: Method[] }) {
  return list.map((m, i) => (
    <section key={i}>
      <h3>{m.y && `${m.y}) `}{m.ten}</h3>
      <Lines text={m.cach} />
    </section>
  ));
}

/** Cách giải và đáp án của câu trắc nghiệm */
function Answered({ q }: { q: Question }) {
  return (
    <>
      {q.k === 'dung-sai' && (
        <ol>
          {q.y.map((y, i) => (
            <li key={i}>
              <p>{'abcd'[i]}) <Rich text={y.t} /></p>
              <p><b>{y.d ? 'Đúng' : 'Sai'}.</b> {y.vi && <Rich text={y.vi} />}</p>
            </li>
          ))}
        </ol>
      )}
      {q.giai && <Lines text={q.giai} />}
      {q.k === 'chon' && <p className="is-answer">Đáp án: {LETTER[q.dung]}. <Rich text={q.dap[q.dung]} /></p>}
      {q.k === 'dien' && (
        <p className="is-answer">
          Đáp án: {q.o.map((o, i) => (
            <Fragment key={i}>
              {i > 0 && '; '}
              {o.nhan && <><Rich text={o.nhan} /> </>}{o.dap}{o.donVi && !o.chon && <> <Rich text={o.donVi} /></>}
            </Fragment>
          ))}
        </p>
      )}
    </>
  );
}

/** Lời giải bài tự luận; dòng "đặt tính" có thêm phép tính đặt dọc */
function Solved({ essay }: { essay: Essay }) {
  return essay.giai.map((l, i) => {
    const w = datTinh(l);
    return (
      <Fragment key={i}>
        <p className={/^Đáp số/.test(l) || w ? 'is-answer' : /^([\d($=]|S = )/.test(l) ? 'is-calc' : undefined}><Rich text={l} /></p>
        {w && <DatTinh w={w} />}
      </Fragment>
    );
  });
}
