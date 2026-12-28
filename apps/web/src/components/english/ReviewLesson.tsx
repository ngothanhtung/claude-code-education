'use client';

import { useState } from 'react';
import { LessonMasthead } from '@/components/LessonLayout';
import { readBook, type ReviewBook } from '@/lib/english';
import { readPictures, readText } from '@/lib/english-work';
import { getLesson, type LessonSlug } from '@/lib/lessons';
import { Task, sgkPage } from './UnitBook';

const PARTS = [
  { id: 'language', name: 'Language', vi: 'Phát âm, từ vựng, ngữ pháp' },
  { id: 'skills', name: 'Skills', vi: 'Đọc, nói, nghe, viết' },
] as const;

/** Bài Review sau mỗi ba Unit của SGK: chỉ có nội dung của sách, làm và chấm như phần Bài học của Unit */
export default function ReviewLesson({ slug, book: B, text, pictures }: { slug: LessonSlug; book: ReviewBook; text: string; pictures?: string }) {
  const [open, setOpen] = useState(false);
  const book = readText(text);
  const pics = readPictures(slug, pictures);

  return (
    <>
      <LessonMasthead slug={slug} intro={getLesson(slug).summary} />

      <main className="lecture">
        <nav className="lecture-nav" aria-label="Các phần của bài Review">
          <ol>
            {PARTS.map((p) => <li key={p.id}><a href={`#${p.id}`}><span lang="en">{p.name}</span> <small>{p.vi}</small></a></li>)}
          </ol>
        </nav>

        <article className="lecture-paper">
          <section>
            <p>
              Phần tiếng Anh là nguyên văn SGK Tiếng Anh 9 Global Success của Nhà xuất bản Giáo dục Việt Nam, trang {B.page} và {B.page + 1}.
              Hướng dẫn tiếng Việt, giải thích đáp án và giọng đọc do SimBook thêm vào.
            </p>
            <div className="lecture-next">
              <a className="btn btn-secondary" href={sgkPage(B.page)} target="_blank" rel="noreferrer">Mở SGK điện tử, trang {B.page}</a>
              <button type="button" className="btn btn-secondary" aria-pressed={open} onClick={() => setOpen(!open)}>
                {open ? 'Ẩn tất cả đáp án' : 'Hiện tất cả đáp án'}
              </button>
            </div>
          </section>

          {PARTS.map((p) => (
            <section key={p.id} id={p.id} className="lecture-part" aria-labelledby={`${p.id}-ten`}>
              <h2 id={`${p.id}-ten`}><span lang="en">{p.name}</span> <small>{p.vi}</small></h2>
              {readBook(B[p.id]).map((part) => (
                <div key={part.name} className="book-part">
                  <h3 lang="en">{part.name}</h3>
                  {part.tasks.map((t) => {
                    const key = `${p.id}.${t.no}`;
                    return <Task key={key} id={key} task={t} text={book[key]} pictures={pics[key]} open={open} />;
                  })}
                </div>
              ))}
            </section>
          ))}
        </article>
      </main>
    </>
  );
}
