import type { Metadata } from 'next';
import Unit11PronunciationLesson from '@/lessons/lop-9/tieng-anh/unit-11/unit-11-phat-am/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-11-phat-am').title };

export default function Page() {
  return <Unit11PronunciationLesson />;
}
