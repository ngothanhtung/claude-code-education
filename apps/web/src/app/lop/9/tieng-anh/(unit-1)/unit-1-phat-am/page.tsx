import type { Metadata } from 'next';
import Unit1PronunciationLesson from '@/lessons/lop-9/tieng-anh/unit-1/unit-1-phat-am/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-1-phat-am').title };

export default function Page() {
  return <Unit1PronunciationLesson />;
}
