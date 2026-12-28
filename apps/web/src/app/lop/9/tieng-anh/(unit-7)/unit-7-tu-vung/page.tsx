import type { Metadata } from 'next';
import Unit7VocabularyLesson from '@/lessons/lop-9/tieng-anh/unit-7/unit-7-tu-vung/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-7-tu-vung').title };

export default function Page() {
  return <Unit7VocabularyLesson />;
}
