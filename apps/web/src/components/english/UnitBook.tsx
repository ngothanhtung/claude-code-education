'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { LessonMasthead } from '@/components/LessonLayout';
import { bookPeriods, readBook, readRows, readWords, spoken, type BookTask, type UnitBook as Book } from '@/lib/english';
import { PERIOD_KEYS, pictured, readLines, readPictures, readProject, readText, sayLines, scriptLines, talkLines, type BookText, type Pictures } from '@/lib/english-work';
import type { LessonSlug } from '@/lib/lessons';
import { turn } from '@/lib/speech';
import { BOOK_PARTS, PERIODS, unitPartHref, type BookPartId } from '@/lib/unit-parts';
import Dialogue from './Dialogue';
import { Reading } from './Karaoke';
import Speak from './Speak';
import UnitNav from './UnitNav';
import Work from './Work';
import { En, Gallery, Sentences, WordTable } from './parts';

/** Bản điện tử của SGK trên trang của Nhà xuất bản Giáo dục Việt Nam, mở đúng trang */
export const sgkPage = (n: number) => `https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-tieng-anh-9-global-success.4879734378#page=${n}`;

/** Nguồn của phần nội dung theo sách; phải giữ trên mọi Unit và Review */
export const Credit = ({ pages }: { pages: string }) => (
  <p lang="en">
    Text and pictures: <i>Tiếng Anh 9 – Global Success</i>, <span lang="vi">Nhà xuất bản Giáo dục Việt Nam</span>, {pages}. Answer notes and
    voices by SimBook.
  </p>
);

const PageLink = ({ page, children }: { page: number; children: ReactNode }) => (
  <a className="book-page" href={sgkPage(page)} target="_blank" rel="noreferrer">{children}</a>
);

/** Nguyên văn của sách trong một bài: hội thoại, bài đọc, bài nghe, câu đọc theo. `again`: bài nghe của bài trước, để nghe lại */
function Source({ text: t, again }: { text: BookText; again?: BookText }) {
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
        <Reading paragraphs={t.read} lines={readLines(t)} />
      )}
      {heard && (
        <>
          <Speak text={scriptLines(heard)} label={heard === t ? 'Listen' : 'Listen again'} />
          {heard === t && (
            <details>
              <summary>Audio script</summary>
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

/** Bảng để học sinh ghi vào vở; hàng một cột trống thì ô trống */
const Grid = ({ rows }: { rows: string[][] }) => (
  <div className="codon-scroll">
    <table className="book-grid">
      <tbody>{(rows.length > 1 ? rows : [...rows, rows[0].map(() => '')]).map((r, i) => <tr key={i}>{r.map((c, k) => (c ? <th key={k} scope={rows.length > 1 ? 'row' : 'col'}>{c}</th> : <td key={k} />))}</tr>)}</tbody>
    </table>
  </div>
);

/** `HOẶC` trong đáp án ngăn các cách viết đều đúng */
const either = (s: string) => s.replaceAll(' HOẶC ', ' / ');

/** Một bài của sách: đề nguyên văn, bài để đọc hoặc nghe, câu hỏi; đáp án mở riêng từng bài hoặc mở cả Unit */
export function Task({ id, task: t, text, again, pictures, open }: { /** `look1.2` */ id: string; task: BookTask; text?: BookText; again?: BookText; pictures?: Pictures[string]; open: boolean }) {
  const { work, art } = pictured(id, t, text, pictures);
  const [seen, setSeen] = useState(open);
  const hasKey = Boolean(t.no) && t.answers.length + t.notes.length + t.after.length > 0;
  /** ví dụ và phần của đề đứng trước câu hỏi, câu hỏi thêm đứng sau */
  const [before, after] = [0, 1].map((k) => (text?.notes ?? []).filter((n) => (!work || !text?.items.length || /^(Example|[ab]\.)/.test(n) ? 0 : 1) === k));
  const body = (
    <>
      <Gallery pictures={art} />
      {!t.no && t.notes.map((n) => <p key={n}><En text={n} /></p>)}
      {t.bullets.length > 0 && <ul>{t.bullets.map((b) => <li key={b}><En text={b} /></li>)}</ul>}
      {t.forms.length > 0 && <div className="lecture-form">{t.forms.map((f) => <p key={f}><En text={f} /></p>)}</div>}
      {text && <Source text={text} again={again} />}
      {!text?.says.length && !text?.talk.length && !text?.read.length && t.says.length > 0 && <Sentences rows={t.says.map((s) => [s.en, s.note])} />}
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
      {hasKey && (
        <details open={open} onToggle={(e) => setSeen(e.currentTarget.open)}>
          <summary>{t.answers.length ? 'Answers' : 'Notes'}</summary>
          {t.answers.length > 0 && (
            <dl className="book-key">
              {t.answers.map((a, i) => (
                <div key={i}>
                  <dt lang="en">{a.label.replace('Đáp án', 'Answer').replace('Gợi ý', 'Suggestion')}</dt>
                  <dd><span lang="en" className="key"><En text={either(a.text)} /></span>{a.why && <span className="why" lang="vi"><En text={a.why} /></span>}</dd>
                </div>
              ))}
            </dl>
          )}
          {[...t.notes, ...t.after].map((n) => <p key={n} lang="vi"><En text={n} /></p>)}
        </details>
      )}
    </>
  );
  if (!t.no) return <div className="book-lead">{body}</div>;
  return (
    <section className="book-task">
      <h4>
        <span className="no">{t.no}</span>
        <span lang="en">{text?.ask}</span>
        <PageLink page={t.page}>Page {t.page}</PageLink>
      </h4>
      {body}
    </section>
  );
}

/** Một trang của phần Bài học: trang đầu (nội dung Unit, bảng từ), một tiết, hoặc Project; đi đúng số bài, số trang của SGK */
export default function UnitBook({ slug, part, book: B, text, pictures, glossary, onExtra }: {
  slug: LessonSlug;
  part: BookPartId;
  book: Book;
  /** nguyên văn của sách, unit-N/sach.ts */
  text: string;
  /** tranh của sách, unit-N/tranh.ts */
  pictures?: string;
  glossary: string;
  /** liên kết sang phần luyện tập thêm ở cuối bài */
  onExtra: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const at = BOOK_PARTS.findIndex((p) => p.id === part);
  const here = BOOK_PARTS[at];
  const [prev, next] = [BOOK_PARTS[at - 1], BOOK_PARTS[at + 1]];
  const period = PERIODS.findIndex((p) => p.id === part);
  const parts = period < 0 ? [] : readBook(bookPeriods(B)[period]);
  const book = readText(text);
  const pics = readPictures(slug, pictures);
  /** "Listen again": nghe lại bài nghe của bài đứng trước */
  const heardBefore = (key: string, no: string) =>
    /listen again/i.test(book[key + no]?.ask ?? '') ? book[key + (Number(no) - 1)] : undefined;
  const [project, projectPage] = readRows(B.project)[0];
  const plan = readProject(text);
  const page = part === '' ? B.page : part === 'project' ? Number(projectPage) : parts.flatMap((p) => p.tasks).find((t) => t.no)!.page;
  const toBook = <a className="btn btn-secondary" href={sgkPage(page)} target="_blank" rel="noreferrer">Open the e-book, page {page}</a>;

  return (
    <>
      <LessonMasthead slug={slug} intro="" />

      <main className="lecture">
        <UnitNav slug={slug} part={part} />

        <article className="lecture-paper">
          {part === '' && (
            <>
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
                <Credit pages={`from page ${B.page}`} />
                <div className="lecture-next">{toBook}</div>
              </section>
              <div className="lecture-part">
                <WordTable words={readWords(glossary)} title="Glossary" />
              </div>
            </>
          )}

          {period >= 0 && (
            <section aria-labelledby="ten-phan">
              <h2 id="ten-phan"><span lang="en">{here.name}</span></h2>
              <div className="lecture-next">
                {toBook}
                <button type="button" className="btn btn-secondary" aria-pressed={open} onClick={() => setOpen(!open)}>
                  {open ? 'Hide all answers' : 'Show all answers'}
                </button>
              </div>
              {parts.map((x) => (
                <div key={x.name} className="book-part">
                  {x.name && <h3 lang="en">{x.name}</h3>}
                  {x.tasks.map((t, k) => {
                    const key = `${PERIOD_KEYS[period]}.`;
                    return (
                      <Task key={k} id={key + t.no} task={t} text={book[key + t.no]} again={heardBefore(key, t.no)}
                        pictures={pics[key + t.no]} open={open} />
                    );
                  })}
                </div>
              ))}
            </section>
          )}

          {part === 'project' && (
            <section aria-labelledby="ten-phan">
              <h2 id="ten-phan"><span lang="en">{here.name}</span></h2>
              <h3><span lang="en">{project}</span> <PageLink page={page}>Page {page}</PageLink></h3>
              <Gallery pictures={pics.project ?? []} />
              {plan.lead && <p lang="en"><b>{plan.lead}</b></p>}
              <ol className="book-steps" lang="en">
                {plan.steps.map((x) => (
                  <li key={x.text}>
                    <p><b>{x.text}</b></p>
                    {x.points.length > 0 && <ul className="book-notes">{x.points.map((p) => <li key={p}>{p}</li>)}</ul>}
                    {x.rows.length > 0 && <Grid rows={x.rows} />}
                  </li>
                ))}
              </ol>
              <h3 lang="en">Now I can …</h3>
              <ul className="lecture-check">
                {readRows(B.can).map(([en]) => (
                  <li key={en}><label><input type="checkbox" /><span lang="en">{en}</span></label></li>
                ))}
              </ul>
              <h3 lang="en">More practice</h3>
              <p lang="en">Written by SimBook, not in the textbook.</p>
              {onExtra}
            </section>
          )}

          <nav className="lecture-turn" aria-label="Previous and next parts">
            {prev && <Link className="btn btn-secondary" href={unitPartHref(slug, prev.id)}><ChevronLeftIcon size={18} aria-hidden="true" /><span lang="en">{prev.name}</span></Link>}
            {next && <Link className="btn btn-primary" href={unitPartHref(slug, next.id)}><span lang="en">{next.name}</span><ChevronRightIcon size={18} aria-hidden="true" /></Link>}
          </nav>
        </article>
      </main>
    </>
  );
}
