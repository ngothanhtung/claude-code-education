import type { Metadata } from 'next';
import Unit10Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-2/unit-10/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: `Unit 10: ${getLesson('unit-10').title}` };

export default function Page() {
  return <Unit10Lesson />;
}
