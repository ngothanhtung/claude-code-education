import type { Metadata } from 'next';
import Unit12Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-2/unit-12/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: `Unit 12: ${getLesson('unit-12').title}` };

export default function Page() {
  return <Unit12Lesson />;
}
