import type { Metadata } from 'next';
import Review1Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-1/review-1/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('review-1').title };

export default function Page() {
  return <Review1Lesson />;
}
