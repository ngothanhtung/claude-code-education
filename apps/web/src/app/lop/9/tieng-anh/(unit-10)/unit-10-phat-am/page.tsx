import type { Metadata } from 'next';
import Unit10PronunciationLesson from '@/lessons/lop-9/tieng-anh/unit-10/unit-10-phat-am/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-10-phat-am').title };

export default function Page() {
  return <Unit10PronunciationLesson />;
}
