import type { Metadata } from 'next';
import LessonTheoryPage from '@/components/LessonTheoryPage';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('thau-kinh').title };

export default function Page() {
  return <LessonTheoryPage slug="thau-kinh" />;
}
