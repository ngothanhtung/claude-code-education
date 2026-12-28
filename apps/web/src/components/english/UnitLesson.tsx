'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { RuleItem } from '@/components/Notebook';
import type { SentenceExercise, SoundExercise, UnitBook as Book, UnitLecture as Lecture, Word } from '@/lib/english';
import type { LessonSlug } from '@/lib/lessons';
import { EXTRA_PARTS, unitPart, unitPartHref, type BookPartId, type UnitPartId } from '@/lib/unit-parts';
import { SentenceLesson, SoundLesson } from './EnglishLesson';
import UnitBook from './UnitBook';
import UnitLecture from './UnitLecture';

interface Part<E> {
  title: string;
  exercises: readonly E[];
  rules: RuleItem[];
}

/** Liên kết cũ dạng unit-1#skills-1, nay mỗi phần là một trang */
function useOldHash(slug: LessonSlug, skip: boolean) {
  const router = useRouter();
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (skip || !hash) return;
    const part = unitPart(hash);
    if (part) router.replace(unitPartHref(slug, part.id));
    else if (hash.startsWith('them-')) router.replace(`${unitPartHref(slug, 'luyen-them')}#${hash}`);
  }, [router, slug, skip]);
}

/**
 * Một Unit của SGK là một bài, gồm hai phần: Bài học (bám SGK, mở đầu tiên) và Luyện tập thêm (SimBook soạn: đọc và nghe, từ vựng,
 * phát âm, ngữ pháp). Mỗi tiết và mỗi phần luyện thêm là một trang riêng (lib/unit-parts.ts); `part` trống là trang đầu của Unit.
 */
export default function UnitLesson({ slug, part = '', book, text, pictures, work, glossary, lecture, vocabulary, pronunciation, grammar }: {
  slug: LessonSlug;
  part?: UnitPartId;
  book: Book;
  /** nguyên văn SGK */
  text: string;
  /** tranh của SGK */
  pictures?: string;
  /** câu hỏi của SimBook, dùng ở phần Luyện tập thêm */
  work: string;
  glossary: string;
  lecture: Lecture;
  vocabulary: Part<SentenceExercise> & { words: Word[] };
  pronunciation: Part<SoundExercise>;
  grammar: Part<SentenceExercise>;
}) {
  useOldHash(slug, part !== '');
  const titles = { 'luyen-them': 'Hội thoại, bài đọc, bài viết mẫu', 'tu-vung': vocabulary.title, 'phat-am': pronunciation.title, 'ngu-phap': grammar.title };
  const here = EXTRA_PARTS.find((p) => p.id === part);

  const tabs = (
    <>
      <nav className="lesson-tabs unit-tabs" aria-label="Hai phần của Unit">
        <Link href={unitPartHref(slug, '')} aria-current={here ? undefined : 'page'}>Bài học<small>Theo SGK, trang {book.page} đến {book.page + 9}</small></Link>
        <Link href={unitPartHref(slug, 'luyen-them')} aria-current={here ? 'page' : undefined}>Luyện tập thêm<small>SimBook soạn, không có trong SGK</small></Link>
      </nav>
      {here && (
        <nav className="unit-parts" aria-label="Các phần luyện tập thêm">
          {EXTRA_PARTS.map((p) => <Link key={p.id} href={unitPartHref(slug, p.id)} title={titles[p.id]} aria-current={p === here ? 'page' : undefined}>{p.name}</Link>)}
        </nav>
      )}
    </>
  );
  const links = (list: readonly (typeof EXTRA_PARTS)[number][]) => (
    <div className="lecture-next">
      {list.map((p) => <Link key={p.id} className="btn btn-secondary" href={unitPartHref(slug, p.id)}>{p.name}</Link>)}
    </div>
  );

  if (!here) {
    return <UnitBook slug={slug} part={part as BookPartId} tabs={tabs} book={book} text={text} pictures={pictures} glossary={glossary} onExtra={links(EXTRA_PARTS)} />;
  }
  if (here.id === 'luyen-them') return <UnitLecture slug={slug} tabs={tabs} book={book} work={work} lecture={lecture} words={vocabulary.words} next={links(EXTRA_PARTS.slice(1))} />;
  const shared = { slug, tabs, part: here.name };
  if (here.id === 'phat-am') return <SoundLesson key={here.id} {...shared} exercises={pronunciation.exercises} rules={pronunciation.rules} />;
  const p = here.id === 'ngu-phap' ? grammar : vocabulary;
  return <SentenceLesson key={here.id} {...shared} exercises={p.exercises} rules={p.rules} words={p === vocabulary ? vocabulary.words : undefined} />;
}
