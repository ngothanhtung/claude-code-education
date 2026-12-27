import type { Metadata } from 'next';
import CungVaDayLesson from '@/lessons/lop-9/toan/duong-tron/cung-va-day/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('cung-va-day').title };

export default function Page() {
  return <CungVaDayLesson />;
}
