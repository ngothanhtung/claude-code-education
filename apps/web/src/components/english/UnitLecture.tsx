'use client';

import type { ReactNode } from 'react';
import { LessonMasthead } from '@/components/LessonLayout';
import { readRows, spoken, type UnitLecture as Lecture, type Word } from '@/lib/english';
import { readerOf, turn, type Voice } from '@/lib/speech';
import { getLesson, type LessonSlug } from '@/lib/lessons';
import Dialogue from './Dialogue';
import Speak from './Speak';
import { En, WordTable } from './parts';

/** Các tiết của một Unit, đúng thứ tự trong SGK Global Success */
const PERIODS = [
  { id: 'getting-started', name: 'Getting Started', vi: 'Hội thoại mở đầu' },
  { id: 'a-closer-look-1', name: 'A Closer Look 1', vi: 'Từ vựng và phát âm' },
  { id: 'a-closer-look-2', name: 'A Closer Look 2', vi: 'Ngữ pháp' },
  { id: 'communication', name: 'Communication', vi: 'Giao tiếp hằng ngày' },
  { id: 'skills-1', name: 'Skills 1', vi: 'Đọc và nói' },
  { id: 'skills-2', name: 'Skills 2', vi: 'Nghe và viết' },
  { id: 'looking-back', name: 'Looking Back', vi: 'Ôn lại' },
] as const;

function Period({ at, children }: { at: number; children: ReactNode }) {
  const p = PERIODS[at];
  return (
    <section id={p.id} className="lecture-part" aria-labelledby={`${p.id}-ten`}>
      <h2 id={`${p.id}-ten`}><span lang="en">{p.name}</span> <small>{p.vi}</small></h2>
      {children}
    </section>
  );
}

const Lines = ({ raw }: { raw: string }) => (
  <ul>{raw.trim().split('\n').map((l) => <li key={l}><En text={l} /></li>)}</ul>
);

/** Câu tiếng Anh có nút nghe, nghĩa ở dòng dưới */
const Sentences = ({ raw, voice = turn }: { raw: string; voice?: (i: number) => Voice }) => (
  <ul className="lecture-says">
    {readRows(raw).map(([en, vi], i) => (
      <li key={en}>
        <Speak text={spoken(en)} voice={voice(i)} />
        <div>
          <p lang="en"><En text={en} /></p>
          <p className="vi">{vi}</p>
        </div>
      </li>
    ))}
  </ul>
);

const Note = ({ children }: { children: ReactNode }) => <p className="lecture-note"><b>Lưu ý:</b> {children}</p>;

/** Phần Bài học của một Unit: giảng lần lượt theo các tiết của SGK, cuối bài nối sang phần luyện tập */
export default function UnitLecture({ slug, tabs, lecture: L, words, practice }: {
  slug: LessonSlug;
  tabs: ReactNode;
  lecture: Lecture;
  words: Word[];
  practice: { id: string; label: string; title: string }[];
}) {
  const talk = readRows(L.start.talk);
  const reader = readerOf(slug);
  return (
    <>
      <LessonMasthead slug={slug} intro={getLesson(slug).summary}>{tabs}</LessonMasthead>

      <main className="lecture">
        <nav className="lecture-nav" aria-label="Các tiết trong Unit">
          <ol>
            {PERIODS.map((p) => (
              <li key={p.id}><a href={`#${p.id}`}><span lang="en">{p.name}</span> <small>{p.vi}</small></a></li>
            ))}
          </ol>
        </nav>

        <article className="lecture-paper">
          <section className="lecture-goals" aria-labelledby="muc-tieu">
            <h2 id="muc-tieu">Mục tiêu</h2>
            <p>Học xong Unit này, em:</p>
            <Lines raw={L.goals} />
          </section>

          <Period at={0}>
            <p>{L.start.scene}</p>
            <Dialogue talk={talk} />
            <details>
              <summary>Bản dịch</summary>
              <dl className="lecture-talk is-vi">
                {talk.map(([who, , vi]) => <div key={vi}><dt>{who}</dt><dd>{vi}</dd></div>)}
              </dl>
            </details>
            <h3>Để ý trong bài</h3>
            <Lines raw={L.start.notice} />
          </Period>

          <Period at={1}>
            <WordTable words={words} title="Từ vựng" heading="h3" />
            <h3>Cách dùng từ</h3>
            <dl className="lecture-defs">
              {readRows(L.words).map(([name, use]) => <div key={name}><dt>{name}</dt><dd><En text={use} /></dd></div>)}
            </dl>
            <h3>Phát âm</h3>
            <dl className="lecture-defs">
              {readRows(L.sounds.rows).map(([sound, how, list]) => (
                <div key={sound}>
                  <dt>{sound}</dt>
                  <dd>
                    <En text={how} />
                    <ul className="lecture-sounds">
                      {list.split(';').map((w) => (
                        <li key={w}><Speak text={spoken(w)} /><span lang="en"><En text={w.trim()} /></span></li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
            <Note><En text={L.sounds.tip} /></Note>
          </Period>

          <Period at={2}>
            {L.grammar.map((g) => (
              <div key={g.name} className="lecture-grammar">
                <h3>{g.name}</h3>
                <p><En text={g.use} /></p>
                <div className="lecture-form">{g.form.trim().split('\n').map((f) => <p key={f}>{f}</p>)}</div>
                <Sentences raw={g.examples} />
                <Note><En text={g.note} /></Note>
              </div>
            ))}
          </Period>

          <Period at={3}>
            <h3><span lang="en">{L.talk.title}</span>: {L.talk.vi.toLowerCase()}</h3>
            <div className="lecture-two">
              <div><h4>Nói</h4><Sentences raw={L.talk.ask} voice={() => 'nu'} /></div>
              <div><h4>Đáp lại</h4><Sentences raw={L.talk.reply} voice={() => 'nam'} /></div>
            </div>
            <Note><En text={L.talk.note} /></Note>
          </Period>

          <Period at={4}>
            <h3 lang="en">{L.read.title}</h3>
            <Speak text={L.read.text} voice={reader.read} label="Nghe bài đọc" />
            <p className="lecture-text" lang="en">{L.read.text}</p>
            <details><summary>Bản dịch</summary><p className="lecture-text">{L.read.vi}</p></details>
            <h3>Cách đọc và gợi ý nói</h3>
            <p><En text={L.read.how} /></p>
          </Period>

          <Period at={5}>
            <h3>Viết</h3>
            <p>{L.write.task}</p>
            <p>Dàn ý:</p>
            <ol>{L.write.outline.trim().split('\n').map((l) => <li key={l}><En text={l} /></li>)}</ol>
            <h3>Nghe bài mẫu</h3>
            <p>Em nghe bài mẫu trước (bấm nút nghe hoặc nghe thầy cô đọc), ghi ý chính theo dàn ý, rồi mở bài ra đối chiếu.</p>
            <Speak text={L.write.sample} voice={reader.sample} label="Nghe bài mẫu" />
            <details>
              <summary>Xem bài mẫu</summary>
              <div className="lecture-text" lang="en">{L.write.sample.split('\n').map((l) => <p key={l}>{l}</p>)}</div>
            </details>
          </Period>

          <Period at={6}>
            <p>Đánh dấu những điều em đã làm được. Điều nào chưa chắc thì xem lại tiết đó.</p>
            <ul className="lecture-check">
              {L.goals.trim().split('\n').map((g) => <li key={g}><label><input type="checkbox" /><span><En text={g} /></span></label></li>)}
            </ul>
            <h3>Luyện tập</h3>
            <div className="lecture-next">
              {practice.map((p) => (
                <a key={p.id} className="btn btn-secondary" href={`#${p.id}`} onClick={() => window.scrollTo(0, 0)}>{p.label}</a>
              ))}
            </div>
          </Period>
        </article>
      </main>
    </>
  );
}
