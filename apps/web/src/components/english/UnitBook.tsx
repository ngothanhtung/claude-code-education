'use client';

import { useState, type ReactNode } from 'react';
import { LessonMasthead } from '@/components/LessonLayout';
import { bookPeriods, readBook, readRows, readWords, spoken, type BookTask, type UnitBook as Book } from '@/lib/english';
import { PERIOD_KEYS, readLines, readText, sayLines, scriptLines, talkLines, workOf, type BookText, type Work as WorkData } from '@/lib/english-work';
import { getLesson, type LessonSlug } from '@/lib/lessons';
import { turn } from '@/lib/speech';
import Dialogue from './Dialogue';
import Speak from './Speak';
import Work from './Work';
import { En, PERIODS, Sentences, WordTable } from './parts';

/** Bản điện tử của SGK trên trang của Nhà xuất bản Giáo dục Việt Nam, mở đúng trang */
const sgkPage = (n: number) => `https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-tieng-anh-9-global-success.4879734378#page=${n}`;

const PageLink = ({ page, children }: { page: number; children: ReactNode }) => (
  <a className="book-page" href={sgkPage(page)} target="_blank" rel="noreferrer">{children}</a>
);

/** Nguyên văn của sách trong một bài: hội thoại, bài đọc, bài nghe, câu đọc theo. `again`: bài nghe của bài trước, để nghe lại */
function Source({ text: t, task, again }: { text: BookText; task: BookTask; again?: BookText }) {
  const heard = t.script.length ? t : again;
  const gapped = t.talk.length > 0 && talkLines(t).length === 0;
  return (
    <>
      {t.title && <h5 lang="en">{t.title}</h5>}
      {t.talk.length > 0 && !gapped && <Dialogue talk={t.talk} />}
      {gapped && (
        <dl className="lecture-talk" lang="en">
          {t.talk.map(([who, s], i) => <div key={i}><dt>{who}</dt><dd>{s}</dd></div>)}
        </dl>
      )}
      {t.read.length > 0 && (
        <>
          <Speak text={readLines(t)} label="Nghe bài đọc" />
          <div className="lecture-text book-text" lang="en">{t.read.map((p) => <p key={p}><En text={p} /></p>)}</div>
        </>
      )}
      {(t.talk.length > 0 || t.read.length > 0) && (task.notes.length > 0 || task.says.length > 0) && (
        <details>
          <summary>{task.says.length ? 'Nghĩa của các câu' : 'Tóm tắt bằng tiếng Việt'}</summary>
          {task.notes.map((n) => <p key={n}><En text={n} /></p>)}
          {task.says.length > 0 && <dl className="book-vi">{task.says.map((x) => <div key={x.en}><dt lang="en"><En text={x.en} /></dt><dd>{x.vi}</dd></div>)}</dl>}
        </details>
      )}
      {heard && (
        <>
          <Speak text={scriptLines(heard)} label={heard === t ? 'Nghe' : 'Nghe lại'} />
          {heard === t && (
            <details>
              <summary>Lời bài nghe (mở khi đã làm xong)</summary>
              <dl className="lecture-talk is-long" lang="en">{t.script.map(([who, s]) => <div key={s}><dt>{who}</dt><dd>{s}</dd></div>)}</dl>
            </details>
          )}
        </>
      )}
      {t.says.length > 0 && (
        <ul className="lecture-says" lang="en">
          {sayLines(t).map((l, i) => <li key={l.text}><Speak {...l} /><p><En text={t.says[i]} /></p></li>)}
        </ul>
      )}
    </>
  );
}

const Notes = ({ list }: { list: string[] }) =>
  list.length > 0 && <ul className="book-notes" lang="en">{list.map((n) => <li key={n}><En text={n.replaceAll('____', '…')} /></li>)}</ul>;

/** Một bài của sách: đề nguyên văn, bài để đọc hoặc nghe, câu hỏi; đáp án mở riêng từng bài hoặc mở cả Unit */
function Task({ task: t, text, again, work, open }: { task: BookTask; text?: BookText; again?: BookText; work: WorkData | null; open: boolean }) {
  const [seen, setSeen] = useState(open);
  const hasSource = Boolean(text && (text.talk.length || text.read.length));
  /** ví dụ và phần của đề đứng trước câu hỏi, câu hỏi thêm đứng sau */
  const [before, after] = [0, 1].map((k) => (text?.notes ?? []).filter((n) => (!work || /^(Example|[ab]\.)/.test(n) ? 0 : 1) === k));
  const body = (
    <>
      {!hasSource && t.notes.map((n) => <p key={n}><En text={n} /></p>)}
      {t.bullets.length > 0 && <ul>{t.bullets.map((b) => <li key={b}><En text={b} /></li>)}</ul>}
      {t.forms.length > 0 && <div className="lecture-form">{t.forms.map((f) => <p key={f}><En text={f} /></p>)}</div>}
      {text && <Source text={text} task={t} again={again} />}
      {!hasSource && !text?.says.length && t.says.length > 0 && <Sentences rows={t.says.map((s) => [s.en, s.vi])} />}
      {t.words.length > 0 && (
        <ul className="lecture-sounds">
          {t.words.map((w, i) => (
            <li key={w}><Speak text={spoken(w)} voice={/[.!?]$/.test(w) ? turn(i) : 'nu'} /><span lang="en">{w}</span></li>
          ))}
        </ul>
      )}
      <Notes list={before} />
      {text && !work && text.box.length > 0 && <ul className="work-words" lang="en">{text.box.map((w) => <li key={w}>{w}</li>)}</ul>}
      {work && <Work work={work} show={seen} />}
      <Notes list={after} />
      {t.answers.length > 0 && (
        <details open={open} onToggle={(e) => setSeen(e.currentTarget.open)}>
          <summary>Đáp án</summary>
          <dl className="book-key">
            {t.answers.map((a, i) => (
              <div key={i}>
                <dt>{a.label}</dt>
                <dd><span lang="en" className="key"><En text={a.text} /></span>{a.why && <span className="why"><En text={a.why} /></span>}</dd>
              </div>
            ))}
          </dl>
          {t.after.map((n) => <p key={n}><En text={n} /></p>)}
        </details>
      )}
    </>
  );
  if (!t.no) return <div className="book-lead">{body}</div>;
  return (
    <section className="book-task">
      <h4>
        <span className="no">{t.no}</span>
        <span>{text && <span lang="en">{text.ask}</span>}<small>{t.ask}</small></span>
        <PageLink page={t.page}>trang {t.page}</PageLink>
      </h4>
      {body}
    </section>
  );
}

/** Phần Bài học của một Unit: đi đúng các tiết, số bài, số trang của SGK, có đáp án */
export default function UnitBook({ slug, tabs, book: B, text, glossary, onExtra }: {
  slug: LessonSlug;
  tabs: ReactNode;
  book: Book;
  /** nguyên văn của sách, unit-N/sach.ts */
  text: string;
  glossary: string;
  /** liên kết sang phần luyện tập thêm ở cuối bài */
  onExtra: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const periods = bookPeriods(B).map(readBook);
  const book = readText(text);
  /** "Listen again": nghe lại bài nghe của bài đứng trước */
  const heardBefore = (key: string, no: string) =>
    /listen again/i.test(book[key + no]?.ask ?? '') ? book[key + (Number(no) - 1)] : undefined;
  const [project, projectPage, projectHow] = readRows(B.project)[0];
  const nav = [
    { id: 'bang-tu', name: 'Glossary', vi: 'Bảng từ của Unit' },
    ...PERIODS,
    { id: 'project', name: 'Project', vi: 'Dự án' },
  ];

  return (
    <>
      <LessonMasthead slug={slug} intro={getLesson(slug).summary}>{tabs}</LessonMasthead>

      <main className="lecture">
        <nav className="lecture-nav" aria-label="Các tiết trong Unit">
          <ol>
            {nav.map((p) => (
              <li key={p.id}><a href={`#${p.id}`}><span lang="en">{p.name}</span> <small>{p.vi}</small></a></li>
            ))}
          </ol>
        </nav>

        <article className="lecture-paper">
          <section aria-labelledby="gom-co">
            <h2 id="gom-co" lang="en">This unit includes</h2>
            <dl className="lecture-defs" lang="en">
              {readRows(B.includes).map(([name, list]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{list.split(';').map((x) => <span key={x} className="book-line">{x.trim()}</span>)}</dd>
                </div>
              ))}
            </dl>
            <p>
              Phần tiếng Anh là nguyên văn SGK Tiếng Anh 9 Global Success của Nhà xuất bản Giáo dục Việt Nam, từ trang {B.page}. Hướng dẫn tiếng
              Việt, giải thích đáp án và giọng đọc do SimBook thêm vào. Bài có tranh thì mở trang sách để xem tranh.
            </p>
            <div className="lecture-next">
              <a className="btn btn-secondary" href={sgkPage(B.page)} target="_blank" rel="noreferrer">Mở SGK điện tử, trang {B.page}</a>
              <button type="button" className="btn btn-secondary" aria-pressed={open} onClick={() => setOpen(!open)}>
                {open ? 'Ẩn tất cả đáp án' : 'Hiện tất cả đáp án'}
              </button>
            </div>
          </section>

          <div className="lecture-part">
            <WordTable words={readWords(glossary)} title="Glossary: bảng từ của Unit" />
          </div>

          {PERIODS.map((p, i) => (
            <section key={p.id} id={p.id} className="lecture-part" aria-labelledby={`${p.id}-ten`}>
              <h2 id={`${p.id}-ten`}><span lang="en">{p.name}</span> <small>{p.vi}</small></h2>
              {periods[i].map((part) => (
                <div key={part.name} className="book-part">
                  {part.name && <h3 lang="en">{part.name}</h3>}
                  {part.tasks.map((t, k) => {
                    const key = `${PERIOD_KEYS[i]}.`;
                    return (
                      <Task key={k} task={t} text={book[key + t.no]} again={heardBefore(key, t.no)}
                        work={workOf(key + t.no, t, book[key + t.no])} open={open} />
                    );
                  })}
                </div>
              ))}
            </section>
          ))}

          <section id="project" className="lecture-part" aria-labelledby="project-ten">
            <h2 id="project-ten"><span lang="en">Project</span> <small>Dự án</small></h2>
            <h3><span lang="en">{project}</span> <PageLink page={Number(projectPage)}>trang {projectPage}</PageLink></h3>
            <p>{projectHow}</p>
            <h3 lang="en">Now I can …</h3>
            <ul className="lecture-check">
              {readRows(B.can).map(([en, vi]) => (
                <li key={en}><label><input type="checkbox" /><span><span lang="en">{en}</span><small>{vi}</small></span></label></li>
              ))}
            </ul>
            <h3>Luyện tập thêm</h3>
            <p>Bài do SimBook soạn theo từ vựng và ngữ pháp của Unit, không có trong SGK.</p>
            {onExtra}
          </section>
        </article>
      </main>
    </>
  );
}
