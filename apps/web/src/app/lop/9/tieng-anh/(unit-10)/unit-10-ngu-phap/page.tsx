import type { Metadata } from 'next';
import Unit10GrammarLesson from '@/lessons/lop-9/tieng-anh/unit-10/unit-10-ngu-phap/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-10-ngu-phap').title };

export default function Page() {
  return <Unit10GrammarLesson />;
}
