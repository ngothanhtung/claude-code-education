'use client';

import { useRef, useState, type ReactNode } from 'react';
import { CheckIcon, XIcon } from 'lucide-react';
import type { Item, Work as Data } from '@/lib/english-work';
import { plain } from '@/lib/plain';
import Match, { isMatch } from './Match';
import Speak from './Speak';
import { En, Pic } from './parts';

/** Câu hỏi có chỗ trống ____ ; đã làm đúng (hoặc mở đáp án) thì điền từ vào chỗ trống */
function Prompt({ text, fill }: { text: string; fill: string }) {
  const parts = text.split('____');
  const words = fill.split(/ ?… ?|; /);
  /** chữ cái đầu cho sẵn ngay trước chỗ trống thì không lặp lại */
  const rest = (w: string, before: string) => (/(^|\s)[a-z]$/i.test(before) && w.startsWith(before.slice(-1)) ? w.slice(1) : w);
  return parts.map((p, i) => (
    <span key={i}>
      {i > 0 && <span className="work-gap">{fill ? rest(parts.length === 2 ? fill : (words[i - 1] ?? ''), parts[i - 1]) : ''}</span>}
      <En text={p} />
    </span>
  ));
}

function Row({ item: x, no, show }: { item: Item; no: number; show: boolean }) {
  const [value, setValue] = useState('');
  /** ghép câu: thứ tự các mảnh đã bấm; đánh dấu nhiều ý: các ý đã chọn */
  const [order, setOrder] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const mine = x.kind === 'order' ? order.map((i) => x.options[i]).join(' ')
    : x.kind === 'tick' ? x.options.filter((_, i) => order.includes(i)).join(', ') : value;
  const right = checked && x.accept.some((a) => plain(a) === plain(mine));
  const wrong = checked && !right;
  const id = `goi-y-${no}`;

  const field = x.kind === 'pick' ? (
    <div className="work-options" role="group" aria-label={`Question ${no}`}>
      {x.options.map((o) => {
        const good = plain(o) === plain(x.accept[0]) && (right || show);
        const bad = wrong && o === value;
        return (
          <button key={o} type="button" className={`quiz-option${good ? ' is-ok' : bad ? ' is-bad' : ''}`} aria-pressed={o === value}
            onClick={() => { setValue(o); setChecked(true); }}>
            <span><En text={o} /></span>
          </button>
        );
      })}
    </div>
  ) : x.kind === 'tick' ? (
    <div className="work-options" role="group" aria-label={`Question ${no}`}>
      {x.options.map((o, i) => {
        const on = order.includes(i);
        const good = x.answer.split(', ').includes(o) && (right || show);
        return (
          <button key={o} type="button" className={`quiz-option${good ? ' is-ok' : wrong && on ? ' is-bad' : ''}`} aria-pressed={on}
            onClick={() => { setOrder(on ? order.filter((k) => k !== i) : [...order, i]); setChecked(false); }}>
            <span>{o}</span>
          </button>
        );
      })}
      <button type="button" className="btn btn-secondary" disabled={!order.length} onClick={() => setChecked(true)}>Check</button>
    </div>
  ) : x.kind === 'order' ? (
    <div className="work-order" lang="en">
      <p className={`work-line${right ? ' is-ok' : wrong ? ' is-bad' : ''}`}>
        {order.length === 0 && <span className="work-empty">Your sentence appears here. Tap a piece to remove it.</span>}
        {order.map((i) => (
          <button key={i} type="button" onClick={() => { setOrder(order.filter((k) => k !== i)); setChecked(false); }}>{x.options[i]}</button>
        ))}
      </p>
      <p className="work-bank">
        {x.options.map((o, i) => (
          <button key={i} type="button" disabled={order.includes(i)}
            onClick={() => { const next = [...order, i]; setOrder(next); setChecked(next.length === x.options.length); }}>{o}</button>
        ))}
      </p>
    </div>
  ) : (
    <textarea rows={2} value={value} onChange={(e) => setValue(e.target.value)} lang="en" aria-label={`Your answer, question ${no}`} name={`cau-${no}`} />
  );

  return (
    <li className={`work-row${x.pic ? ' has-pic' : ''}`}>
      <span className="work-no">{no}</span>
      <div>
        {x.pic && <Pic pic={x.pic} />}
        {(x.prompt || x.say) && (
          <p className="work-prompt" id={id}>
            {x.say && <Speak text={x.say} />}
            <span><Prompt text={x.prompt} fill={x.kind === 'pick' && (right || show) ? x.answer : ''} /></span>
          </p>
        )}
        {field}
        <p className="work-verdict" role="status">
          {right && <span className="is-ok"><CheckIcon aria-hidden="true" /> Correct!</span>}
          {wrong && !show && <span className="is-bad"><XIcon aria-hidden="true" /> Not quite. Try again.</span>}
          {show && x.answer && x.kind !== 'pick' && <span lang="en"><b>{x.kind === 'write' ? 'Suggested answer: ' : 'Answer: '}{x.answer.replaceAll(' HOẶC ', ' / ')}</b></span>}
          {(right || show) && x.why && <span className="why"><En text={x.why} /></span>}
        </p>
      </div>
    </li>
  );
}

/** Từ của từng chỗ trống: `Have … finished`, `weren’t studying; were chatting` */
const gapWords = (x: Item, gaps: number) => (gaps < 2 ? [x.answer.replaceAll(' HOẶC ', ' / ')] : x.answer.split(/ ?… ?|; /));

/** Câu điền từ: gõ ngay tại chỗ trống trong câu; câu không có chỗ trống (gợi ý bằng nghĩa) thì ô nằm cùng dòng */
function TypeRow({ item: x, no, show, values, graded, right, size, onChange, onEnter }: {
  item: Item; no: number; show: boolean;
  values: string[]; graded: boolean; right: boolean;
  /** số chữ của ô, chung cho cả bài để không lộ độ dài đáp án */
  size: number;
  onChange: (gap: number, v: string) => void;
  onEnter: (el: HTMLInputElement) => void;
}) {
  const parts = x.prompt.split('____');
  const inline = parts.length > 1;
  const words = gapWords(x, values.length);

  const gap = (i: number) => {
    // chữ cái đầu cho sẵn trước chỗ trống thì không lặp lại trong đáp án
    const first = /(?:^|\s)([a-z])$/i.exec(parts[i])?.[1];
    if (show && !right) return <span className="work-gap" lang="en">{first && words[i]?.startsWith(first) ? words[i].slice(1) : words[i]}</span>;
    const ok = right || (values.length > 1 && plain(values[i]) === plain(words[i] ?? ''));
    return (
      <input value={values[i]} onChange={(e) => onChange(i, e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onEnter(e.currentTarget); } }}
        aria-label={`Question ${no}${values.length > 1 ? `, gap ${i + 1}` : ''}`} aria-invalid={graded && !ok ? true : undefined}
        lang="en" autoComplete="off" autoCapitalize="off" spellCheck={false} name={`cau-${no}-${i + 1}`}
        className={`work-gap-in${graded ? (ok ? ' is-ok' : ' is-bad') : ''}`} style={{ width: `calc(${size}ch + 22px)` }} />
    );
  };

  /** ô đi liền với chữ cái cho sẵn và dấu câu, không bị tách dòng */
  const line: ReactNode[] = [];
  if (inline) {
    let head = parts[0];
    for (let i = 1; i < parts.length; i++) {
      const lead = /(?:(?<=\s)|^)[A-Za-z“(]$/.exec(head)?.[0] ?? '';
      const tail = /^[.,;:?!”’)]+/.exec(parts[i])?.[0] ?? '';
      line.push(<En key={`c${i}`} text={head.slice(0, head.length - lead.length)} />, <span key={`o${i}`} className="work-hold">{lead}{gap(i - 1)}{tail}</span>);
      head = parts[i].slice(tail.length);
    }
    line.push(<En key="c" text={head} />);
  }

  return (
    <li className={`work-row is-type${x.pic ? (inline ? ' has-side-pic' : ' has-pic') : ''}`}>
      <span className="work-no">{no}</span>
      <div>
        {x.pic && <Pic pic={x.pic} />}
        <div className={inline ? 'work-fill' : 'work-fill is-pair'}>
          {x.say && <Speak text={x.say} />}
          {inline ? <p>{line}</p> : <>{x.prompt && <p><En text={x.prompt} /></p>}<span className="work-hold">{gap(0)}</span></>}
          {graded && !(show && !right) && (right
            ? <CheckIcon className="quiz-mark is-ok" aria-label="correct" />
            : <XIcon className="quiz-mark is-bad" aria-label="incorrect" />)}
        </div>
        {(right || show) && x.why && <p className="work-verdict"><span className="why"><En text={x.why} /></span></p>}
      </div>
    </li>
  );
}

/** Các câu hỏi của một bài: bấm là chấm ngay, câu gõ chữ chấm chung bằng một nút (hoặc Enter từng câu); `show`: hiện đáp án */
export default function Work(props: { work: Data; show: boolean }) {
  return isMatch(props.work) ? <Match work={props.work} show={props.show} /> : <Questions {...props} />;
}

function Questions({ work: w, show }: { work: Data; show: boolean }) {
  const typed = w.items.flatMap((x, i) => (x.kind === 'type' ? [i] : []));
  const [values, setValues] = useState(() => w.items.map((x) => Array<string>(Math.max(1, x.prompt.split('____').length - 1)).fill('')));
  const [graded, setGraded] = useState<number[]>([]);
  const root = useRef<HTMLDivElement>(null);

  const full = (i: number) => values[i].every((v) => v.trim());
  const right = (i: number) => graded.includes(i) && w.items[i].accept.some((a) => plain(a) === plain(values[i].join(' ')));
  const size = Math.min(24, Math.max(8, ...typed.flatMap((i) => gapWords(w.items[i], values[i].length).map((a) => a.length))));
  const good = typed.filter(right).length;
  const left = typed.filter((i) => !full(i)).length;

  function put(row: number, gap: number, v: string) {
    setValues(values.map((r, i) => (i === row ? r.map((old, k) => (k === gap ? v : old)) : r)));
    setGraded(graded.filter((i) => i !== row));
  }

  /** Enter: chấm câu này, rồi sang ô trống kế tiếp */
  function enter(row: number, el: HTMLInputElement) {
    if (full(row)) setGraded([...new Set([...graded, row])]);
    const all = [...(root.current?.querySelectorAll<HTMLInputElement>('.work-gap-in') ?? [])];
    all.slice(all.indexOf(el) + 1).find((x) => !x.value.trim())?.focus();
  }

  /** từ đã gõ thì mờ đi trong khung; khung chỉ để nhìn, học sinh tự gõ */
  const used = [...values.flat(), ...values.filter((r) => r.length > 1).map((r) => r.join(' '))].map(plain);
  return (
    <div className="work" ref={root}>
      {w.how && <p className="work-how">{w.how}</p>}
      {w.bank && (
        <ul className="work-words" lang="en" aria-label="Word box">
          {w.bank.map((b) => {
            const word = b.replace(/ x\d$/, '');
            const times = Number(/ x(\d)$/.exec(b)?.[1] ?? 1);
            return (
              <li key={b} className={used.filter((u) => u === plain(word)).length >= times ? 'is-used' : undefined}>{b}</li>
            );
          })}
        </ul>
      )}
      <ol className={`work-list${w.items.every((x) => x.pic && !x.prompt.includes('____')) ? ' is-pics' : w.sheet ? ' is-sheet' : ''}`}>
        {w.items.map((x, i) => (x.kind === 'type'
          ? <TypeRow key={i} item={x} no={i + 1} show={show} values={values[i]} graded={graded.includes(i)} right={right(i)} size={size}
              onChange={(k, v) => put(i, k, v)} onEnter={(el) => enter(i, el)} />
          : <Row key={i} item={x} no={i + 1} show={show} />))}
      </ol>
      {typed.length > 0 && !show && (
        <div className="work-check">
          <button type="button" className="btn btn-secondary" disabled={left === typed.length} onClick={() => setGraded(typed.filter(full))}>Check</button>
          <p role="status">
            {graded.length > 0 && <><b>{good}/{typed.length}</b> correct{left ? `, ${left} left to fill in` : good < typed.length ? '. Fix the red boxes, then check again' : ''}.</>}
          </p>
        </div>
      )}
    </div>
  );
}
