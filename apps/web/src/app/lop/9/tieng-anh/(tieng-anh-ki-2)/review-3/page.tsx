import type { Metadata } from 'next';
import Review3Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-2/review-3/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('review-3').title };

export default function Page() {
  return <Review3Lesson />;
}
