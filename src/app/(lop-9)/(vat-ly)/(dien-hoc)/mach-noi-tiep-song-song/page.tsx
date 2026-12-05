import type { Metadata } from 'next';
import LessonTheoryPage from '@/components/LessonTheoryPage';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('mach-noi-tiep-song-song').title };

export default function Page() {
  return <LessonTheoryPage slug="mach-noi-tiep-song-song" />;
}
