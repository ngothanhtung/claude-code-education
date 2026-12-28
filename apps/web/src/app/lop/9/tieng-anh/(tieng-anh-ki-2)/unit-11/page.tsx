import type { Metadata } from 'next';
import Unit11Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-2/unit-11/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: `Unit 11: ${getLesson('unit-11').title}` };

export default function Page() {
  return <Unit11Lesson />;
}
