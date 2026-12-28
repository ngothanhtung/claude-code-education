import type { Metadata } from 'next';
import Unit2Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-1/unit-2/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: `Unit 2: ${getLesson('unit-2').title}` };

export default function Page() {
  return <Unit2Lesson />;
}
