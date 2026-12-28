import type { Metadata } from 'next';
import Unit2PronunciationLesson from '@/lessons/lop-9/tieng-anh/unit-2/unit-2-phat-am/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('unit-2-phat-am').title };

export default function Page() {
  return <Unit2PronunciationLesson />;
}
