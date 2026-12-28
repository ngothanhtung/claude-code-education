import type { Metadata } from 'next';
import Unit3Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-1/unit-3/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: `Unit 3: ${getLesson('unit-3').title}` };

export default function Page() {
  return <Unit3Lesson />;
}
