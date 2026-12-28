import type { Metadata } from 'next';
import Unit3VocabularyLesson from '@/lessons/lop-9/tieng-anh/unit-3/unit-3-tu-vung/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-3-tu-vung').title };

export default function Page() {
  return <Unit3VocabularyLesson />;
}
