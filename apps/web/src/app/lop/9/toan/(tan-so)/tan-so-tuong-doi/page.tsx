import type { Metadata } from 'next';
import TanSoLesson from '@/lessons/lop-9/toan/tan-so/tan-so-tuong-doi/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('tan-so-tuong-doi').title };

export default function Page() {
  return <TanSoLesson />;
}
