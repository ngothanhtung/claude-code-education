import type { Metadata } from 'next';
import Unit12GrammarLesson from '@/lessons/lop-9/tieng-anh/unit-12/unit-12-ngu-phap/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-12-ngu-phap').title };

export default function Page() {
  return <Unit12GrammarLesson />;
}
