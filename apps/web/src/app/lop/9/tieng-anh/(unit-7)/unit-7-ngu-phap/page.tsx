import type { Metadata } from 'next';
import Unit7GrammarLesson from '@/lessons/lop-9/tieng-anh/unit-7/unit-7-ngu-phap/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-7-ngu-phap').title };

export default function Page() {
  return <Unit7GrammarLesson />;
}
