import type { Metadata } from 'next';
import Unit6Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-1/unit-6/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: `Unit 6: ${getLesson('unit-6').title}` };

export default function Page() {
  return <Unit6Lesson />;
}
