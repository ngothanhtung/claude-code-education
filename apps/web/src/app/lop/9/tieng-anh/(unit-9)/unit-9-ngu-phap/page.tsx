import type { Metadata } from 'next';
import Unit9GrammarLesson from '@/lessons/lop-9/tieng-anh/unit-9/unit-9-ngu-phap/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-9-ngu-phap').title };

export default function Page() {
  return <Unit9GrammarLesson />;
}
