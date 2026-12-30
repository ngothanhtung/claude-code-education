'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { leadOf, spoken, wordsOf } from '@/lib/english';
import { audioFile, type Line, type Voice } from '@/lib/speech';
import TIMING from '@/lib/speech-timing.json';
import Speak, { RATE, type Progress } from './Speak';

const starts = TIMING as Record<string, number[]>;

/** Giọng của máy, hoặc câu chưa đo mốc: chỉ đóng khung cả câu */
const NO_MARK = -2;

const SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'];

/** Cuộn theo từ đang đọc khi nó ra ngoài màn hình; học sinh tự cuộn thì thôi, tới lần bấm nghe sau mới cuộn lại */
function useFollowScroll<T extends HTMLElement>(playing: boolean, step: string) {
  const box = useRef<T>(null);
  const own = useRef(false);
  const last = useRef(0);
  useEffect(() => {
    if (!playing) return;
    own.current = false;
    last.current = 0;
    const take = () => { own.current = true; };
    const key = (e: KeyboardEvent) => { if (SCROLL_KEYS.includes(e.key)) take(); };
    // bấm vào thanh cuộn của trang
    const bar = (e: PointerEvent) => { if (e.clientX >= document.documentElement.clientWidth) take(); };
    window.addEventListener('wheel', take, { passive: true });
    window.addEventListener('touchmove', take, { passive: true });
    window.addEventListener('keydown', key);
    window.addEventListener('pointerdown', bar);
    return () => {
      window.removeEventListener('wheel', take);
      window.removeEventListener('touchmove', take);
      window.removeEventListener('keydown', key);
      window.removeEventListener('pointerdown', bar);
    };
  }, [playing]);
  useEffect(() => {
    // đang cuộn dở thì chờ, để không giật
    if (!playing || own.current || performance.now() - last.current < 700) return;
    const el = box.current?.querySelector('.sung.is-now') ?? (box.current?.matches('.sung-line') ? box.current : box.current?.querySelector('.sung-line.is-on'));
    // lời bài nghe còn đóng thì không cuộn tới
    if (!el || el.closest('details:not([open])')) return;
    const { top, bottom } = el.getBoundingClientRect();
    // chừa thanh trên cùng và hàng nút công cụ dưới cùng
    if (top >= 72 && bottom <= window.innerHeight - 72) return;
    last.current = performance.now();
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: el.classList.contains('sung') ? 'center' : 'nearest', behavior: still ? 'auto' : 'smooth' });
  }, [playing, step]);
  return box;
}

/**
 * Theo giọng đọc. `at(i)`: từ đang đọc của đoạn i (-1: chưa tới từ đầu; NO_MARK: không biết đang ở từ nào; null: đoạn này không đọc);
 * `lineClass(i)`: đoạn đang đọc, đã đọc hay chưa đọc; `box`: gắn vào khung chứa các đoạn để trang cuộn theo
 */
export function useKaraoke<T extends HTMLElement>(lines: Line[]) {
  const [now, setNow] = useState<{ line: number; word: number; all: boolean } | null>(null);
  /** `only`: nút chỉ đọc riêng đoạn này, các đoạn khác giữ nguyên */
  const follow = (p: Progress, only?: number) => {
    if (!p) return setNow(null);
    const line = only ?? p.line;
    const all = only === undefined;
    const marks = starts[audioFile(lines[line])];
    const word = p.time < 0 || !marks ? NO_MARK : marks.findLastIndex((ms) => ms <= p.time * 1000);
    // gọi mỗi khung hình: chỉ vẽ lại khi sang từ khác
    setNow((old) => (old?.line === line && old.word === word && old.all === all ? old : { line, word, all }));
  };
  const box = useFollowScroll<T>(now !== null, now ? `${now.line}.${now.word}` : '');
  const lineClass = (i: number) => {
    if (now?.line === i) return 'sung-line is-on';
    return now?.all && i > now.line ? 'sung-line is-ahead' : 'sung-line';
  };
  return { follow, box, lineClass, at: (i: number) => (now?.line === i ? now.word : null) };
}

/**
 * Chữ chạy theo giọng đọc: từ đang đọc đổi màu, gạch chân chạy từ đầu tới cuối từ, đúng bằng thời gian đọc từ đó;
 * từ chưa đọc nhạt màu. `from`: `text` bắt đầu từ từ thứ mấy của `line`. Chuyển động nằm hết trong CSS (.sung), ở đây chỉ đổi lớp khi sang từ khác.
 */
export function Sung({ text, line, at, from = 0 }: { text: string; line: Line; at: number | null; from?: number }) {
  const marks = starts[audioFile(line)] ?? [];
  /** ms trên đồng hồ thật; chỗ nghỉ sau từ không tính, ước theo số chữ cái */
  const length = (k: number, letters: number) =>
    Math.round(Math.max(90, Math.min((marks[k + 1] ?? Infinity) - marks[k], 160 + 70 * letters)) / RATE);
  return wordsOf(text).map((word, i) => {
    const k = from + i;
    const now = at === k;
    const state = at === null || at === NO_MARK ? '' : k > at ? ' is-next' : now ? ' is-now' : ' is-done';
    return (
      <span key={k}>
        {i > 0 && ' '}
        <span className={`sung${state}`}>
          <span style={now ? { animationDuration: `${length(k, word.reduce((n, x) => n + x.text.length, 0))}ms` } : undefined}>
            {word.map((x, n) => {
              const body = x.under ? <u>{x.text}</u> : x.text;
              return x.bold ? <b key={n} className="en">{body}</b> : <span key={n}>{body}</span>;
            })}
          </span>
        </span>
      </span>
    );
  });
}

/** Bài đọc, mỗi đoạn văn ứng với một đoạn đọc trong `lines`. Đoạn có thể mở đầu bằng "1. ____", phần này không đọc */
export function Reading({ paragraphs, lines }: { paragraphs: string[]; lines: Line[] }) {
  const { follow, at, box, lineClass } = useKaraoke<HTMLDivElement>(lines);
  return (
    <>
      <Speak text={lines} label="Listen" onProgress={(p) => follow(p)} />
      <div ref={box} className="lecture-text book-text" lang="en">
        {paragraphs.map((p, i) => {
          const lead = leadOf(p);
          return <p key={p} className={lineClass(i)}>{lead}<Sung text={p.slice(lead.length)} line={lines[i]} at={at(i)} /></p>;
        })}
      </div>
    </>
  );
}

/** Một câu mẫu có nút nghe riêng, nghĩa (nếu có) ở dòng dưới. `inline`: câu ngắn xếp cạnh nhau */
export function Say({ text, voice, vi, inline }: { text: string; voice: Voice; vi?: ReactNode; inline?: boolean }) {
  const line = { text: spoken(text), voice };
  const { follow, at, box, lineClass } = useKaraoke<HTMLLIElement>([line]);
  const lead = leadOf(text);
  const body = <>{lead}<Sung text={text.slice(lead.length)} line={line} at={at(0)} /></>;
  return (
    <li ref={box} className={lineClass(0)}>
      <Speak {...line} onProgress={(p) => follow(p)} />
      {inline ? <span lang="en">{body}</span> : <div><p lang="en">{body}</p>{vi && <p className="vi">{vi}</p>}</div>}
    </li>
  );
}

/** Bài nghe: lời đọc nằm trong mục đóng sẵn, mở ra thì chữ chạy theo giọng. `rows`: [người nói, câu]; `hidden`: chưa được xem lời */
export function Script({ rows, lines, label, summary, className, hidden }: {
  rows: string[][];
  lines: Line[];
  label: string;
  summary: string;
  className?: string;
  hidden?: boolean;
}) {
  const { follow, at, box, lineClass } = useKaraoke<HTMLDListElement>(lines);
  return (
    <>
      <Speak text={lines} label={label} onProgress={(p) => follow(p)} />
      {!hidden && (
        <details>
          <summary>{summary}</summary>
          <dl ref={box} className={className} lang="en">
            {rows.map(([who, text], i) => (
              <div key={i} className={lineClass(i)}><dt>{who}</dt><dd><span><Sung text={text} line={lines[i]} at={at(i)} /></span></dd></div>
            ))}
          </dl>
        </details>
      )}
    </>
  );
}

/** Bài mẫu nghe rồi mới mở ra xem: cả bài là một lượt đọc, nên đóng khung cả bài */
export function Sample({ line, summary }: { line: Line; summary: string }) {
  const { follow, at, box, lineClass } = useKaraoke<HTMLDivElement>([line]);
  const paragraphs = line.text.split('\n');
  const from = (i: number) => paragraphs.slice(0, i).reduce((n, p) => n + wordsOf(p).length, 0);
  return (
    <>
      <Speak text={[line]} label="Listen" onProgress={(p) => follow(p)} />
      <details>
        <summary>{summary}</summary>
        <div ref={box} className={`lecture-text ${lineClass(0)}`} lang="en">
          {paragraphs.map((p, i) => <p key={i}><Sung text={p} line={line} at={at(0)} from={from(i)} /></p>)}
        </div>
      </details>
    </>
  );
}
