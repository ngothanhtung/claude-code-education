import type { Metadata } from 'next';
import Unit7Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-2/unit-7/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: `Unit 7: ${getLesson('unit-7').title}` };

export default function Page() {
  return <Unit7Lesson />;
}
