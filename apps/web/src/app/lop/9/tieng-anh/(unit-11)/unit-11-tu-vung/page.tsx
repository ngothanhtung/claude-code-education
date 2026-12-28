import type { Metadata } from 'next';
import Unit11VocabularyLesson from '@/lessons/lop-9/tieng-anh/unit-11/unit-11-tu-vung/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-11-tu-vung').title };

export default function Page() {
  return <Unit11VocabularyLesson />;
}
