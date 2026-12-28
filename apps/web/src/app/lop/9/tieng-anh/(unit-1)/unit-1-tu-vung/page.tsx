import type { Metadata } from 'next';
import Unit1VocabularyLesson from '@/lessons/lop-9/tieng-anh/unit-1/unit-1-tu-vung/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-1-tu-vung').title };

export default function Page() {
  return <Unit1VocabularyLesson />;
}
