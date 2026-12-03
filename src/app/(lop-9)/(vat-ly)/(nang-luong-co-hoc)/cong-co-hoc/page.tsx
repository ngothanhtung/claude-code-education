import type { Metadata } from 'next';
import LessonTheoryPage from '@/components/LessonTheoryPage';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('cong-co-hoc').title };

export default function Page() {
  return <LessonTheoryPage slug="cong-co-hoc" />;
}
