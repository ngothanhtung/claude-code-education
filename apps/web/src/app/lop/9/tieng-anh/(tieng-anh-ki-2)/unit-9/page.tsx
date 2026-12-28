import type { Metadata } from 'next';
import Unit9Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-2/unit-9/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: `Unit 9: ${getLesson('unit-9').title}` };

export default function Page() {
  return <Unit9Lesson />;
}
