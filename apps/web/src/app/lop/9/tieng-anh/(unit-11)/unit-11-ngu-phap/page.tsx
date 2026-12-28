import type { Metadata } from 'next';
import Unit11GrammarLesson from '@/lessons/lop-9/tieng-anh/unit-11/unit-11-ngu-phap/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-11-ngu-phap').title };

export default function Page() {
  return <Unit11GrammarLesson />;
}
