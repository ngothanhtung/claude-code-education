import type { Metadata } from 'next';
import LessonTheoryPage from '@/components/LessonTheoryPage';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('the-nang').title };

export default function Page() {
  return <LessonTheoryPage slug="the-nang" />;
}
