'use client';

import { useState } from 'react';
import { CheckIcon, XIcon } from 'lucide-react';
import { plain, type Item, type Work as Data } from '@/lib/english-work';
import Speak from './Speak';
import { En } from './parts';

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
  /** ghép câu: thứ tự các mảnh đã bấm */
  const [order, setOrder] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const mine = x.kind === 'order' ? order.map((i) => x.options[i]).join(' ') : value;
  const right = checked && x.accept.some((a) => plain(a) === plain(mine));
  const wrong = checked && !right;
  const gaps = x.prompt.split('____').length - 1;
  const id = `goi-y-${no}`;

  const field = x.kind === 'pick' ? (
    <div className="work-options" role="group" aria-label={`Câu ${no}`}>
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
  ) : x.kind === 'type' ? (
    <form className="work-type" onSubmit={(e) => { e.preventDefault(); setChecked(Boolean(value.trim())); }}>
      <input value={value} onChange={(e) => { setValue(e.target.value); setChecked(false); }} aria-label={`Đáp án câu ${no}`}
        lang="en" autoComplete="off" autoCapitalize="off" spellCheck={false} name={`cau-${no}`}
        placeholder={gaps > 1 ? 'từ thứ nhất, từ thứ hai' : ''} className={right ? 'is-ok' : wrong ? 'is-bad' : undefined} />
      <button type="submit" className="btn btn-secondary">Kiểm tra</button>
    </form>
  ) : x.kind === 'order' ? (
    <div className="work-order" lang="en">
      <p className={`work-line${right ? ' is-ok' : wrong ? ' is-bad' : ''}`}>
        {order.length === 0 && <span className="work-empty" lang="vi">Câu của em hiện ở đây. Bấm vào mảnh đã chọn để bỏ ra.</span>}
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
    <textarea rows={2} value={value} onChange={(e) => setValue(e.target.value)} lang="en" aria-label={`Câu của em, câu ${no}`} name={`cau-${no}`} />
  );

  return (
    <li className="work-row">
      <span className="work-no">{no}</span>
      <div>
        {(x.prompt || x.say) && (
          <p className="work-prompt" id={id}>
            {x.say && <Speak text={x.say} />}
            <span><Prompt text={x.prompt} fill={(x.kind === 'pick' || x.kind === 'type') && (right || show) ? x.answer : ''} /></span>
          </p>
        )}
        {field}
        <p className="work-verdict" role="status">
          {right && <span className="is-ok"><CheckIcon aria-hidden="true" /> Đúng rồi!</span>}
          {wrong && !show && <span className="is-bad"><XIcon aria-hidden="true" /> Chưa đúng, em thử lại.</span>}
          {show && x.answer && x.kind !== 'pick' && <span lang="en"><b>{x.kind === 'write' ? 'Gợi ý: ' : 'Đáp án: '}{x.answer}</b></span>}
          {(right || show) && x.why && <span className="why"><En text={x.why} /></span>}
        </p>
      </div>
    </li>
  );
}

/** Các câu hỏi của một bài: bấm hoặc gõ là chấm ngay; `show`: hiện đáp án */
export default function Work({ work: w, show }: { work: Data; show: boolean }) {
  return (
    <div className="work">
      <p className="work-how">{w.how}</p>
      {w.bank && <ul className="work-words" lang="en" aria-label="Các từ để chọn">{w.bank.map((b) => <li key={b}>{b}</li>)}</ul>}
      {w.defs && <ul className="work-defs">{w.defs.map((d) => <li key={d.key}><b>{d.key}</b><span><En text={d.text} /></span></li>)}</ul>}
      <ol className={w.sheet ? 'work-list is-sheet' : 'work-list'}>{w.items.map((x, i) => <Row key={i} item={x} no={i + 1} show={show} />)}</ol>
    </div>
  );
}
