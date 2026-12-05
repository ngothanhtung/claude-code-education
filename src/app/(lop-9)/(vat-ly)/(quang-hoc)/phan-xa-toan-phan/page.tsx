import type { Metadata } from 'next';
import LessonTheoryPage from '@/components/LessonTheoryPage';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('phan-xa-toan-phan').title };

export default function Page() {
  return <LessonTheoryPage slug="phan-xa-toan-phan" />;
}
