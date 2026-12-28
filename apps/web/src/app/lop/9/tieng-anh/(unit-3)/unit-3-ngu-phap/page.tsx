import type { Metadata } from 'next';
import Unit3GrammarLesson from '@/lessons/lop-9/tieng-anh/unit-3/unit-3-ngu-phap/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-3-ngu-phap').title };

export default function Page() {
  return <Unit3GrammarLesson />;
}
