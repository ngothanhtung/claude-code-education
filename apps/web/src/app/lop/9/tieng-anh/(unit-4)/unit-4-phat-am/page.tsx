import type { Metadata } from 'next';
import Unit4PronunciationLesson from '@/lessons/lop-9/tieng-anh/unit-4/unit-4-phat-am/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-4-phat-am').title };

export default function Page() {
  return <Unit4PronunciationLesson />;
}
