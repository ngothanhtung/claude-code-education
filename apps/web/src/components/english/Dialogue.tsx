'use client';

import { useState } from 'react';
import { spoken, wordsOf } from '@/lib/english';
import { audioFile, castOf } from '@/lib/speech';
import TIMING from '@/lib/speech-timing.json';
import Speak, { type Progress } from './Speak';

const starts = TIMING as Record<string, number[]>;

/** Lời dài (bài đăng, lời kể): tên người nói đứng trên, đoạn văn ở dưới */
const LONG = 200;

/** Hội thoại có chữ chạy theo giọng đọc: từ đang đọc tô bút dạ, từ đã đọc đổi màu mực. `talk`: người nói, câu, nghĩa */
export default function Dialogue({ talk }: { talk: string[][] }) {
  /** câu đang đọc và từ đang đọc trong câu (-1: chưa tới từ đầu, hoặc không có mốc) */
  const [now, setNow] = useState<{ line: number; word: number } | null>(null);
  const cast = castOf(talk);
  const lines = talk.map(([, en], i) => ({ text: spoken(en), voice: cast[i] }));

  const follow = (p: Progress, from = 0) => {
    if (!p) return setNow(null);
    const line = p.line + from;
    const word = p.time < 0 ? -1 : (starts[audioFile(lines[line])] ?? []).findLastIndex((ms) => ms <= p.time * 1000);
    // gọi mỗi khung hình: chỉ vẽ lại khi sang từ khác
    setNow((old) => (old?.line === line && old.word === word ? old : { line, word }));
  };

  return (
    <>
      <Speak text={lines} label="Nghe cả bài" onProgress={follow} />
      <dl className={`lecture-talk${talk.reduce((n, [, en]) => n + en.length, 0) > LONG * talk.length ? ' is-long' : ''}`} lang="en">
        {talk.map(([who, en], i) => {
          const at = now?.line === i ? now.word : null;
          return (
            <div key={en} className={at === null ? undefined : 'is-on'}>
              <dt>{who}</dt>
              <dd>
                <Speak {...lines[i]} onProgress={(p) => follow(p, i)} />
                <span>
                  {wordsOf(en).map((word, k) => (
                    <span key={k}>
                      {k > 0 && ' '}
                      <span className={at === null || k > at ? undefined : k === at ? 'sung is-now' : 'sung'}>
                        {word.map((x, n) => (x.bold ? <b key={n} className="en">{x.text}</b> : x.text))}
                      </span>
                    </span>
                  ))}
                </span>
              </dd>
            </div>
          );
        })}
      </dl>
    </>
  );
}
