import type { Metadata } from 'next';
import Unit8GrammarLesson from '@/lessons/lop-9/tieng-anh/unit-8/unit-8-ngu-phap/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-8-ngu-phap').title };

export default function Page() {
  return <Unit8GrammarLesson />;
}
