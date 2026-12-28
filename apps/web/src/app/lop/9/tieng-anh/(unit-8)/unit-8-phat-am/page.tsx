import type { Metadata } from 'next';
import Unit8PronunciationLesson from '@/lessons/lop-9/tieng-anh/unit-8/unit-8-phat-am/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-8-phat-am').title };

export default function Page() {
  return <Unit8PronunciationLesson />;
}
