import type { Metadata } from 'next';
import Unit5PronunciationLesson from '@/lessons/lop-9/tieng-anh/unit-5/unit-5-phat-am/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-5-phat-am').title };

export default function Page() {
  return <Unit5PronunciationLesson />;
}
