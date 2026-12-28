import type { Metadata } from 'next';
import Unit10VocabularyLesson from '@/lessons/lop-9/tieng-anh/unit-10/unit-10-tu-vung/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-10-tu-vung').title };

export default function Page() {
  return <Unit10VocabularyLesson />;
}
