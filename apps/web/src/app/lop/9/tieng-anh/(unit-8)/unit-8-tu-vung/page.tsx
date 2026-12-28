import type { Metadata } from 'next';
import Unit8VocabularyLesson from '@/lessons/lop-9/tieng-anh/unit-8/unit-8-tu-vung/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-8-tu-vung').title };

export default function Page() {
  return <Unit8VocabularyLesson />;
}
