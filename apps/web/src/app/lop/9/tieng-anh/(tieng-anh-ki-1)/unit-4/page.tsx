import type { Metadata } from 'next';
import Unit4Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-1/unit-4/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: `Unit 4: ${getLesson('unit-4').title}` };

export default function Page() {
  return <Unit4Lesson />;
}
