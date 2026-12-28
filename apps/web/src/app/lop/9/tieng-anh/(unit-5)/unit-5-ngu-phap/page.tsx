import type { Metadata } from 'next';
import Unit5GrammarLesson from '@/lessons/lop-9/tieng-anh/unit-5/unit-5-ngu-phap/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-5-ngu-phap').title };

export default function Page() {
  return <Unit5GrammarLesson />;
}
