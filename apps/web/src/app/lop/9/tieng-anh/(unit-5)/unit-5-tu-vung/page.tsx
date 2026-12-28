import type { Metadata } from 'next';
import Unit5VocabularyLesson from '@/lessons/lop-9/tieng-anh/unit-5/unit-5-tu-vung/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-5-tu-vung').title };

export default function Page() {
  return <Unit5VocabularyLesson />;
}
