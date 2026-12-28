'use client';

import { useSyncExternalStore } from 'react';
import type { RuleItem } from '@/components/Notebook';
import type { SentenceExercise, SoundExercise, UnitBook as Book, UnitLecture as Lecture, Word } from '@/lib/english';
import type { LessonSlug } from '@/lib/lessons';
import { SentenceLesson, SoundLesson } from './EnglishLesson';
import UnitBook from './UnitBook';
import UnitLecture from './UnitLecture';

interface Part<E> {
  title: string;
  exercises: readonly E[];
  rules: RuleItem[];
}

function onHash(fn: () => void) {
  window.addEventListener('hashchange', fn);
  return () => window.removeEventListener('hashchange', fn);
}

/**
 * Một Unit của SGK là một bài, gồm hai phần: Bài học (bám SGK, mở đầu tiên) và Luyện tập thêm (SimBook soạn: đọc và nghe, từ vựng,
 * phát âm, ngữ pháp). Phần đang mở nằm ở #hash nên tải lại trang hay gửi liên kết đều đúng chỗ.
 */
export default function UnitLesson({ slug, book, text, work, glossary, lecture, vocabulary, pronunciation, grammar }: {
  slug: LessonSlug;
  book: Book;
  /** nguyên văn SGK */
  text: string;
  /** câu hỏi của SimBook, dùng ở phần Luyện tập thêm */
  work: string;
  glossary: string;
  lecture: Lecture;
  vocabulary: Part<SentenceExercise> & { words: Word[] };
  pronunciation: Part<SoundExercise>;
  grammar: Part<SentenceExercise>;
}) {
  const hash = useSyncExternalStore(onHash, () => window.location.hash.slice(1), () => '');
  const extra = [
    { id: 'luyen-them', label: 'Đọc và nghe', title: 'Hội thoại, bài đọc, bài viết mẫu' },
    { id: 'tu-vung', label: 'Từ vựng', title: vocabulary.title },
    { id: 'phat-am', label: 'Phát âm', title: pronunciation.title },
    { id: 'ngu-phap', label: 'Ngữ pháp', title: grammar.title },
  ];
  // các mục trong phần Đọc và nghe có id bắt đầu bằng "them-"; mọi hash khác (vd. #skills-1) thuộc phần Bài học
  const here = hash.startsWith('them-') ? extra[0] : extra.find((p) => p.id === hash);

  const tabs = (
    <>
      <nav className="lesson-tabs unit-tabs" aria-label="Hai phần của Unit">
        <a href="#bai-hoc" aria-current={here ? undefined : 'page'}>Bài học<small>Theo SGK, trang {book.page} đến {book.page + 9}</small></a>
        <a href="#luyen-them" aria-current={here ? 'page' : undefined}>Luyện tập thêm<small>SimBook soạn, không có trong SGK</small></a>
      </nav>
      {here && (
        <nav className="unit-parts" aria-label="Các phần luyện tập thêm">
          {extra.map((p) => <a key={p.id} href={`#${p.id}`} title={p.title} aria-current={p === here ? 'page' : undefined}>{p.label}</a>)}
        </nav>
      )}
    </>
  );
  const links = (list: typeof extra) => (
    <div className="lecture-next">
      {list.map((p) => <a key={p.id} className="btn btn-secondary" href={`#${p.id}`} onClick={() => window.scrollTo(0, 0)}>{p.label}</a>)}
    </div>
  );

  if (!here) return <UnitBook slug={slug} tabs={tabs} book={book} text={text} glossary={glossary} onExtra={links(extra)} />;
  if (here.id === 'luyen-them') return <UnitLecture slug={slug} tabs={tabs} book={book} work={work} lecture={lecture} words={vocabulary.words} next={links(extra.slice(1))} />;
  const shared = { slug, tabs, part: here.label };
  if (here.id === 'phat-am') return <SoundLesson key={here.id} {...shared} exercises={pronunciation.exercises} rules={pronunciation.rules} />;
  const p = here.id === 'ngu-phap' ? grammar : vocabulary;
  return <SentenceLesson key={here.id} {...shared} exercises={p.exercises} rules={p.rules} words={p === vocabulary ? vocabulary.words : undefined} />;
}
