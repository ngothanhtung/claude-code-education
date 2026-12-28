import type { Metadata } from 'next';
import Unit3PronunciationLesson from '@/lessons/lop-9/tieng-anh/unit-3/unit-3-phat-am/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-3-phat-am').title };

export default function Page() {
  return <Unit3PronunciationLesson />;
}
