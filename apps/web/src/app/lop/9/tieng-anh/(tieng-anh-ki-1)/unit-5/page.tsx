import type { Metadata } from 'next';
import Unit5Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-1/unit-5/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: `Unit 5: ${getLesson('unit-5').title}` };

export default function Page() {
  return <Unit5Lesson />;
}
