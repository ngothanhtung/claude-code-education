import type { Metadata } from 'next';
import Unit6GrammarLesson from '@/lessons/lop-9/tieng-anh/unit-6/unit-6-ngu-phap/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-6-ngu-phap').title };

export default function Page() {
  return <Unit6GrammarLesson />;
}
