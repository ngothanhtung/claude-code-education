'use client';

import { spoken } from '@/lib/english';
import { castOf } from '@/lib/speech';
import { Sung, useKaraoke } from './Karaoke';
import Speak from './Speak';

/** Lời dài (bài đăng, lời kể): tên người nói đứng trên, đoạn văn ở dưới */
const LONG = 200;

/** Hội thoại có chữ chạy theo giọng đọc: từ đang đọc tô bút dạ, từ đã đọc đổi màu mực. `talk`: người nói, câu, nghĩa */
export default function Dialogue({ talk }: { talk: string[][] }) {
  const cast = castOf(talk);
  const lines = talk.map(([, en], i) => ({ text: spoken(en), voice: cast[i] }));
  const { follow, at } = useKaraoke(lines);

  return (
    <>
      <Speak text={lines} label="Nghe cả bài" onProgress={follow} />
      <dl className={`lecture-talk${talk.reduce((n, [, en]) => n + en.length, 0) > LONG * talk.length ? ' is-long' : ''}`} lang="en">
        {talk.map(([who, en], i) => (
          <div key={en} className={at(i) === null ? undefined : 'is-on'}>
            <dt>{who}</dt>
            <dd>
              <Speak {...lines[i]} onProgress={(p) => follow(p, i)} />
              <span><Sung text={en} line={lines[i]} at={at(i)} /></span>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
