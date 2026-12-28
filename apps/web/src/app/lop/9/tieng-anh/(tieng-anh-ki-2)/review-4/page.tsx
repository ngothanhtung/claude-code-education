import type { Metadata } from 'next';
import Review4Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-2/review-4/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('review-4').title };

export default function Page() {
  return <Review4Lesson />;
}
