'use client';

import { useState } from 'react';
import { wordsOf } from '@/lib/english';
import { audioFile, type Line } from '@/lib/speech';
import TIMING from '@/lib/speech-timing.json';
import Speak, { RATE, type Progress } from './Speak';

const starts = TIMING as Record<string, number[]>;

/** Theo giọng đọc: `at(i)` là từ đang đọc của đoạn i (-1: chưa tới từ đầu hoặc không có mốc; null: đoạn này không đọc) */
export function useKaraoke(lines: Line[]) {
  const [now, setNow] = useState<{ line: number; word: number } | null>(null);
  /** `from`: nút chỉ đọc các đoạn kể từ đoạn này */
  const follow = (p: Progress, from = 0) => {
    if (!p) return setNow(null);
    const line = p.line + from;
    const word = p.time < 0 ? -1 : (starts[audioFile(lines[line])] ?? []).findLastIndex((ms) => ms <= p.time * 1000);
    // gọi mỗi khung hình: chỉ vẽ lại khi sang từ khác
    setNow((old) => (old?.line === line && old.word === word ? old : { line, word }));
  };
  return { follow, at: (i: number) => (now?.line === i ? now.word : null) };
}

/**
 * Chữ chạy theo giọng đọc: mực quét từ trái sang phải trong từ đang đọc, đúng bằng thời gian đọc từ đó, nền bút dạ hiện rồi mờ dần;
 * từ chưa đọc nhạt màu. Chuyển động nằm hết trong CSS (.sung), ở đây chỉ đổi lớp khi sang từ khác.
 */
export function Sung({ text, line, at }: { text: string; line: Line; at: number | null }) {
  const marks = starts[audioFile(line)] ?? [];
  /** ms trên đồng hồ thật; chỗ nghỉ sau từ không tính, ước theo số chữ cái */
  const length = (k: number, letters: number) =>
    Math.round(Math.max(90, Math.min((marks[k + 1] ?? Infinity) - marks[k], 160 + 70 * letters)) / RATE);
  return wordsOf(text).map((word, k) => {
    const now = at === k && marks.length > 0;
    const state = at === null ? '' : k > at ? ' is-next' : now ? ' is-now' : ' is-done';
    return (
      <span key={k}>
        {k > 0 && ' '}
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
  const { follow, at } = useKaraoke(lines);
  return (
    <>
      <Speak text={lines} label="Nghe bài đọc" onProgress={follow} />
      <div className="lecture-text book-text" lang="en">
        {paragraphs.map((p, i) => {
          const lead = /^\d\. _{4} /.exec(p)?.[0] ?? '';
          return <p key={p}>{lead}<Sung text={p.slice(lead.length)} line={lines[i]} at={at(i)} /></p>;
        })}
      </div>
    </>
  );
}
