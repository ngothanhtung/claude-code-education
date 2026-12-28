import type { Metadata } from 'next';
import Unit9PronunciationLesson from '@/lessons/lop-9/tieng-anh/unit-9/unit-9-phat-am/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-9-phat-am').title };

export default function Page() {
  return <Unit9PronunciationLesson />;
}
