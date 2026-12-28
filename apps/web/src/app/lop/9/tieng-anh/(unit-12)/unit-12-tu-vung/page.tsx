import type { Metadata } from 'next';
import Unit12VocabularyLesson from '@/lessons/lop-9/tieng-anh/unit-12/unit-12-tu-vung/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-12-tu-vung').title };

export default function Page() {
  return <Unit12VocabularyLesson />;
}
