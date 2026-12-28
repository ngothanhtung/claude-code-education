import type { Metadata } from 'next';
import Unit8Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-2/unit-8/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: `Unit 8: ${getLesson('unit-8').title}` };

export default function Page() {
  return <Unit8Lesson />;
}
