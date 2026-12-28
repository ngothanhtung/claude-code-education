import type { Metadata } from 'next';
import Unit1Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-1/unit-1/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: `Unit 1: ${getLesson('unit-1').title}` };

export default function Page() {
  return <Unit1Lesson />;
}
