'use client';

import { useState, type ReactNode } from 'react';
import { LessonMasthead } from '@/components/LessonLayout';
import { bookPeriods, readBook, readRows, spoken, type BookTask, type UnitBook, type UnitLecture as Lecture, type Word } from '@/lib/english';
import { PERIOD_KEYS, practiceOf, readWork } from '@/lib/english-work';
import { readerOf } from '@/lib/speech';
import { getLesson, type LessonSlug } from '@/lib/lessons';
import Dialogue from './Dialogue';
import Speak from './Speak';
import Work from './Work';
import { En, Sentences, WordTable } from './parts';

/** Các mục; id bắt đầu bằng "them-" để UnitLesson biết hash thuộc phần Luyện tập thêm */
const SECTIONS = [
  { id: 'them-hoi-thoai', name: 'Hội thoại' },
  { id: 'them-tu-vung', name: 'Từ vựng và phát âm' },
  { id: 'them-ngu-phap', name: 'Ngữ pháp' },
  { id: 'them-giao-tiep', name: 'Giao tiếp' },
  { id: 'them-doc', name: 'Đọc và nói' },
  { id: 'them-viet', name: 'Nghe và viết' },
  { id: 'them-tu-kiem-tra', name: 'Tự kiểm tra' },
] as const;

function Period({ at, children }: { at: number; children: ReactNode }) {
  const p = SECTIONS[at];
  return (
    <section id={p.id} className="lecture-part" aria-labelledby={`${p.id}-ten`}>
      <h2 id={`${p.id}-ten`}>{p.name}</h2>
      {children}
    </section>
  );
}

const Lines = ({ raw }: { raw: string }) => (
  <ul>{raw.trim().split('\n').map((l) => <li key={l}><En text={l} /></li>)}</ul>
);

const Note = ({ children }: { children: ReactNode }) => <p className="lecture-note"><b>Lưu ý:</b> {children}</p>;

/** Câu hỏi của SimBook, chấm ngay trên trang */
function Questions({ lines, task, title = 'Trả lời câu hỏi' }: { lines?: string[]; task?: BookTask; title?: string }) {
  const [seen, setSeen] = useState(false);
  if (!lines) return null;
  return (
    <div className="book-study">
      <h4>{title}</h4>
      <Work work={practiceOf(lines, task)} show={seen} />
      <button type="button" className="btn btn-secondary" aria-pressed={seen} onClick={() => setSeen(!seen)}>{seen ? 'Ẩn đáp án' : 'Hiện đáp án'}</button>
    </div>
  );
}

/** Luyện tập thêm, phần Đọc và nghe: hội thoại, ví dụ, bài đọc, bài viết mẫu do SimBook soạn theo chủ đề của Unit */
export default function UnitLecture({ slug, tabs, book, work, lecture: L, words, next }: {
  slug: LessonSlug;
  tabs: ReactNode;
  /** đáp án cho các câu luyện cùng dạng với bài của sách */
  book: UnitBook;
  work: string;
  lecture: Lecture;
  words: Word[];
  /** liên kết sang các phần bài tập */
  next: ReactNode;
}) {
  const talk = readRows(L.start.talk);
  const reader = readerOf(slug);
  const written = readWork(work);
  /** các bài luyện cùng dạng với bài của sách, chia theo ngữ pháp hay từ vựng */
  const drills = bookPeriods(book).flatMap((raw, i) => readBook(raw).flatMap((part) => part.tasks.map((task) => ({
    key: `${PERIOD_KEYS[i]}.${task.no}`, task, grammar: PERIOD_KEYS[i] === 'look2' || part.name === 'Grammar',
  })))).filter((d) => written[d.key]);
  const drill = (grammar: boolean) => drills.filter((d) => d.grammar === grammar)
    .map((d, i) => <Questions key={d.key} lines={written[d.key]} task={d.task} title={`Luyện tập ${i + 1}`} />);
  return (
    <>
      <LessonMasthead slug={slug} intro={getLesson(slug).summary}>{tabs}</LessonMasthead>

      <main className="lecture">
        <nav className="lecture-nav" aria-label="Các mục trong phần này">
          <ol>
            {SECTIONS.map((p) => <li key={p.id}><a href={`#${p.id}`}>{p.name}</a></li>)}
          </ol>
        </nav>

        <article className="lecture-paper">
          <section className="lecture-goals" aria-labelledby="muc-tieu">
            <h2 id="muc-tieu">Mục tiêu</h2>
            <p>Phần này do SimBook soạn theo chủ đề và ngữ pháp của Unit, không có trong SGK. Học xong, em:</p>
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
            <Questions lines={written.talk} />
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
            {drill(false)}
          </Period>

          <Period at={2}>
            {L.grammar.map((g) => (
              <div key={g.name} className="lecture-grammar">
                <h3>{g.name}</h3>
                <p><En text={g.use} /></p>
                <div className="lecture-form">{g.form.trim().split('\n').map((f) => <p key={f}>{f}</p>)}</div>
                <Sentences rows={readRows(g.examples)} />
                <Note><En text={g.note} /></Note>
              </div>
            ))}
            {drill(true)}
          </Period>

          <Period at={3}>
            <h3><span lang="en">{L.talk.title}</span>: {L.talk.vi.toLowerCase()}</h3>
            <div className="lecture-two">
              <div><h4>Nói</h4><Sentences rows={readRows(L.talk.ask)} voice={() => 'nu'} /></div>
              <div><h4>Đáp lại</h4><Sentences rows={readRows(L.talk.reply)} voice={() => 'nam'} /></div>
            </div>
            <Note><En text={L.talk.note} /></Note>
          </Period>

          <Period at={4}>
            <h3 lang="en">{L.read.title}</h3>
            <Speak text={L.read.text} voice={reader.read} label="Nghe bài đọc" />
            <p className="lecture-text" lang="en">{L.read.text}</p>
            <details><summary>Bản dịch</summary><p className="lecture-text">{L.read.vi}</p></details>
            <Questions lines={written.read} />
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
            <Questions lines={written.listen} />
          </Period>

          <Period at={6}>
            <p>Đánh dấu những điều em đã làm được. Điều nào chưa chắc thì xem lại mục đó.</p>
            <ul className="lecture-check">
              {L.goals.trim().split('\n').map((g) => <li key={g}><label><input type="checkbox" /><span><En text={g} /></span></label></li>)}
            </ul>
            <h3>Luyện tập</h3>
            {next}
          </Period>
        </article>
      </main>
    </>
  );
}
