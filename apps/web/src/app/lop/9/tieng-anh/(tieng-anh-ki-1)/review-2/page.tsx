import type { Metadata } from 'next';
import Review2Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-1/review-2/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('review-2').title };

export default function Page() {
  return <Review2Lesson />;
}
