import type { Metadata } from 'next';
import LessonTheoryPage from '@/components/LessonTheoryPage';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('lang-kinh').title };

export default function Page() {
  return <LessonTheoryPage slug="lang-kinh" />;
}
