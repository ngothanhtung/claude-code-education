'use client';

import { Fragment, type CSSProperties } from 'react';
import { CheckIcon, XIcon } from 'lucide-react';
import { glossarySpoken, spoken, type Option, type Word } from '@/lib/english';
import type { Picture } from '@/lib/english-work';
import { turn, type Voice } from '@/lib/speech';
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

/** Câu tiếng Anh có nút nghe, nghĩa ở dòng dưới; mỗi dòng [câu, nghĩa] */
export const Sentences = ({ rows, voice = turn }: { rows: string[][]; voice?: (i: number) => Voice }) => (
  <ul className="lecture-says">
    {rows.map(([en, vi], i) => (
      <li key={en}>
        <Speak text={spoken(en)} voice={voice(i)} />
        <div>
          <p lang="en"><En text={en} /></p>
          {vi && <p className="vi"><En text={vi} /></p>}
        </div>
      </li>
    ))}
  </ul>
);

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
              onClick={() => onPick(i)}>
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
          : picked !== null ? <><b>Chưa đúng.</b> Thử lại, hoặc bấm “Hiện đáp án” ở phần Bài giải.</>
            : 'Chọn một đáp án để kiểm tra. Chọn đúng thì bài giải hiện ra.'}
      </p>
    </div>
  );
}

/** Bảng từ vựng của Unit, từ đang dùng trong bài được tô nổi khi đã hiện đáp án */
export function WordTable({ words, title, used = '', heading: Heading = 'h2' }: { words: Word[]; title: string; used?: string; heading?: 'h2' | 'h3' }) {
  const text = used.toLowerCase();
  const examples = words.some((w) => w.ex);
  return (
    <section className="codon-table word-table" aria-labelledby="bang-tu">
      <Heading id="bang-tu">{title}</Heading>
      <div className="codon-scroll">
        <table>
          <thead>
            <tr><th scope="col">Word</th><th scope="col">Pronunciation</th><th scope="col">Meaning</th>{examples && <th scope="col">Example</th>}</tr>
          </thead>
          <tbody>
            {words.map((w) => (
              <tr key={w.word} className={text.includes(w.word.toLowerCase()) ? 'on' : undefined}>
                <th scope="row">
                  <span className="word-cell"><Speak text={glossarySpoken(w.word)} /><span lang="en">{w.word}</span> {w.pos && <em>({w.pos})</em>}</span>
                </th>
                <td className="ipa">{w.ipa}</td>
                <td>{w.mean}</td>
                {examples && <td lang="en">{w.ex}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** Tranh của SGK; ảnh nhỏ đã nén sẵn nên không cần next/image */
export const Pic = ({ pic, className }: { pic: Picture; className?: string }) => (
  <img src={pic.src} width={pic.width} height={pic.height} alt={pic.alt} loading="lazy" decoding="async" className={className} draggable={false} />
);

/** Tranh minh họa của một bài: các tranh cùng hàng cao bằng nhau */
export const Gallery = ({ pictures }: { pictures: Picture[] }) =>
  pictures.length > 0 && (
    <div className="book-pics">
      {pictures.map((p) => <span key={p.src} style={{ '--ratio': p.width / p.height, maxWidth: p.width * 1.25 } as CSSProperties}><Pic pic={p} /></span>)}
    </div>
  );
