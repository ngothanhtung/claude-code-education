import type { Metadata } from 'next';
import Unit6PronunciationLesson from '@/lessons/lop-9/tieng-anh/unit-6/unit-6-phat-am/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-6-phat-am').title };

export default function Page() {
  return <Unit6PronunciationLesson />;
}
