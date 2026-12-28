import type { Metadata } from 'next';
import Unit4VocabularyLesson from '@/lessons/lop-9/tieng-anh/unit-4/unit-4-tu-vung/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-4-tu-vung').title };

export default function Page() {
  return <Unit4VocabularyLesson />;
}
