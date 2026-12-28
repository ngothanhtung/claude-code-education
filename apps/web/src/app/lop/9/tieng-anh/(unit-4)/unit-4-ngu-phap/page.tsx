import type { Metadata } from 'next';
import Unit4GrammarLesson from '@/lessons/lop-9/tieng-anh/unit-4/unit-4-ngu-phap/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-4-ngu-phap').title };

export default function Page() {
  return <Unit4GrammarLesson />;
}
