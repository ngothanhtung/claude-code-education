'use client';

import { Fragment } from 'react';
import { CheckIcon, XIcon } from 'lucide-react';
import type { Option, Word } from '@/lib/english';
import Speak from './Speak';

/** Phiên âm /ɑː/ không bị ngắt dòng ở dấu gạch chéo */
const Ipa = ({ text }: { text: string }) =>
  text.split(/(\/[^/\s]+\/)/).map((s, i) => (i % 2 ? <span key={i} className="nowrap">{s}</span> : s));

/** Chữ có **tiếng Anh** in đậm và [phần gạch chân]; `hide`: che phần tiếng Anh (bài giải khi chưa hiện đáp án) */
export function En({ text, hide = false }: { text: string; hide?: boolean }) {
  return text.split('**').map((s, i) => {
    if (i % 2 && hide) return <span key={i} className="blank">?</span>;
    const body = s.split(/[[\]]/).map((x, k) => (k % 2 ? <u key={k}>{x}</u> : <Fragment key={k}><Ipa text={x} /></Fragment>));
    return i % 2 ? <b key={i} lang="en" className="en">{body}</b> : <Fragment key={i}>{body}</Fragment>;
  });
}

/** Các lựa chọn của bài: bấm là chấm ngay; đáp án đúng chỉ hiện khi chọn đúng hoặc khi mở đáp án */
export function AnswerBox({ options, picked, show, why, onPick }: {
  options: Option[];
  picked: number | null;
  show: boolean;
  why: string;
  onPick: (i: number) => void;
}) {
  const right = picked !== null && options[picked].ok;
  return (
    <div className="en-answer">
      <h3 id="chon-dap-an">Chọn đáp án</h3>
      <div className="quiz-options en-options" role="group" aria-labelledby="chon-dap-an">
        {options.map((o, i) => {
          const state = o.ok && (show || right) ? 'is-ok' : i === picked && !o.ok ? 'is-bad' : '';
          return (
            <button key={o.text} type="button" className={`quiz-option ${state}`} aria-pressed={i === picked}
              onClick={(e) => {
                onPick(i);
                if (e.detail > 0) e.currentTarget.blur(); // để phím Space sau đó chạy hình minh họa
              }}>
              <b>{'ABCD'[i]}</b>
              <span lang="en"><En text={o.text} /></span>
              {state === 'is-ok' && <CheckIcon className="quiz-mark is-ok" aria-label="đúng" />}
              {state === 'is-bad' && <XIcon className="quiz-mark is-bad" aria-label="sai" />}
            </button>
          );
        })}
      </div>
      <p className={`en-verdict${right ? ' is-ok' : picked !== null && !show ? ' is-bad' : ''}`} role="status">
        {right || show ? <>{right && <b>Đúng rồi! </b>}<En text={why} /></>
          : picked !== null ? <><b>Chưa đúng.</b> Thử lại, hoặc chạy hình minh họa để xem từng bước.</>
            : 'Tự chọn trước, rồi chạy hình minh họa để kiểm tra.'}
      </p>
    </div>
  );
}

/** Bảng từ vựng của Unit, từ đang dùng trong bài được tô nổi khi đã hiện đáp án */
export function WordTable({ words, title, used = '' }: { words: Word[]; title: string; used?: string }) {
  const text = used.toLowerCase();
  return (
    <section className="codon-table word-table" aria-labelledby="bang-tu">
      <h2 id="bang-tu">{title}</h2>
      <div className="codon-scroll">
        <table>
          <thead>
            <tr><th scope="col">Từ</th><th scope="col">Phiên âm</th><th scope="col">Nghĩa</th><th scope="col">Ví dụ</th></tr>
          </thead>
          <tbody>
            {words.map((w) => (
              <tr key={w.word} className={text.includes(w.word.toLowerCase()) ? 'on' : undefined}>
                <th scope="row">
                  <span className="word-cell"><Speak text={w.word} /><span lang="en">{w.word}</span> <em>({w.pos})</em></span>
                </th>
                <td className="ipa">{w.ipa}</td>
                <td>{w.mean}</td>
                <td lang="en">{w.ex}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
