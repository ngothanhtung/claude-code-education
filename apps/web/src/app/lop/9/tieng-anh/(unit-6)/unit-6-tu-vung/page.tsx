import type { Metadata } from 'next';
import Unit6VocabularyLesson from '@/lessons/lop-9/tieng-anh/unit-6/unit-6-tu-vung/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-6-tu-vung').title };

export default function Page() {
  return <Unit6VocabularyLesson />;
}
