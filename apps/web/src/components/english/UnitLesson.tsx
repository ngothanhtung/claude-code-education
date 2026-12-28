'use client';

import { useSyncExternalStore } from 'react';
import type { RuleItem } from '@/components/Notebook';
import type { SentenceExercise, SoundExercise, UnitLecture as Lecture, Word } from '@/lib/english';
import type { LessonSlug } from '@/lib/lessons';
import { SentenceLesson, SoundLesson } from './EnglishLesson';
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

/** Một Unit của SGK là một bài: phần Bài học (mở đầu tiên) rồi ba phần luyện tập; phần đang mở nằm ở #hash nên tải lại trang hay gửi liên kết đều đúng chỗ */
export default function UnitLesson({ slug, lecture, vocabulary, pronunciation, grammar }: {
  slug: LessonSlug;
  lecture: Lecture;
  vocabulary: Part<SentenceExercise> & { words: Word[] };
  pronunciation: Part<SoundExercise>;
  grammar: Part<SentenceExercise>;
}) {
  const hash = useSyncExternalStore(onHash, () => window.location.hash.slice(1), () => '');
  const parts = [
    { id: 'bai-hoc', label: 'Bài học', title: 'Giảng theo từng tiết của SGK' },
    { id: 'tu-vung', label: 'Từ vựng', title: vocabulary.title },
    { id: 'phat-am', label: 'Phát âm', title: pronunciation.title },
    { id: 'ngu-phap', label: 'Ngữ pháp', title: grammar.title },
  ];
  // #mục-trong-bài-học (vd. #skills-1) cũng rơi vào phần Bài học
  const here = parts.find((p) => p.id === hash) ?? parts[0];

  const tabs = (
    <nav className="lesson-tabs unit-tabs" aria-label="Các phần của Unit">
      {parts.map((p) => (
        <a key={p.id} href={`#${p.id}`} aria-current={p === here ? 'page' : undefined}>
          {p.label}
          <small>{p.title}</small>
        </a>
      ))}
    </nav>
  );
  const shared = { slug, tabs, part: here.label };

  if (here.id === 'bai-hoc') {
    return <UnitLecture slug={slug} tabs={tabs} lecture={lecture} words={vocabulary.words} practice={parts.slice(1)} />;
  }
  if (here.id === 'phat-am') return <SoundLesson key={here.id} {...shared} exercises={pronunciation.exercises} rules={pronunciation.rules} />;
  const p = here.id === 'ngu-phap' ? grammar : vocabulary;
  return <SentenceLesson key={here.id} {...shared} exercises={p.exercises} rules={p.rules} words={p === vocabulary ? vocabulary.words : undefined} />;
}
