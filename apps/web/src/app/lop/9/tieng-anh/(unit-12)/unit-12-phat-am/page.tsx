import type { Metadata } from 'next';
import Unit12PronunciationLesson from '@/lessons/lop-9/tieng-anh/unit-12/unit-12-phat-am/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-12-phat-am').title };

export default function Page() {
  return <Unit12PronunciationLesson />;
}
