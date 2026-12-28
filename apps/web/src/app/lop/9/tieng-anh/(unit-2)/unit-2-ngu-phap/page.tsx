import type { Metadata } from 'next';
import Unit2GrammarLesson from '@/lessons/lop-9/tieng-anh/unit-2/unit-2-ngu-phap/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-2-ngu-phap').title };

export default function Page() {
  return <Unit2GrammarLesson />;
}
