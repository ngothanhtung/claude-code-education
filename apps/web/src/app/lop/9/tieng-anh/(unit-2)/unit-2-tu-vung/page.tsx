import type { Metadata } from 'next';
import Unit2VocabularyLesson from '@/lessons/lop-9/tieng-anh/unit-2/unit-2-tu-vung/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-2-tu-vung').title };

export default function Page() {
  return <Unit2VocabularyLesson />;
}
