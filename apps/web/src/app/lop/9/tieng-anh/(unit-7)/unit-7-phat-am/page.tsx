import type { Metadata } from 'next';
import Unit7PronunciationLesson from '@/lessons/lop-9/tieng-anh/unit-7/unit-7-phat-am/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-7-phat-am').title };

export default function Page() {
  return <Unit7PronunciationLesson />;
}
