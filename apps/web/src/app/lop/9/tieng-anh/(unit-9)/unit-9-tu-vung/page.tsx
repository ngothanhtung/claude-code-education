import type { Metadata } from 'next';
import Unit9VocabularyLesson from '@/lessons/lop-9/tieng-anh/unit-9/unit-9-tu-vung/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-9-tu-vung').title };

export default function Page() {
  return <Unit9VocabularyLesson />;
}
