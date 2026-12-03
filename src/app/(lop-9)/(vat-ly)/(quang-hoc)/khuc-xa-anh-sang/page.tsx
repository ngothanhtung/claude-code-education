import type { Metadata } from 'next';
import LessonTheoryPage from '@/components/LessonTheoryPage';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('khuc-xa-anh-sang').title };

export default function Page() {
  return <LessonTheoryPage slug="khuc-xa-anh-sang" />;
}
