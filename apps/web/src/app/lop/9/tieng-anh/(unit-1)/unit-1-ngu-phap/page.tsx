import type { Metadata } from 'next';
import Unit1GrammarLesson from '@/lessons/lop-9/tieng-anh/unit-1/unit-1-ngu-phap/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-1-ngu-phap').title };

export default function Page() {
  return <Unit1GrammarLesson />;
}
