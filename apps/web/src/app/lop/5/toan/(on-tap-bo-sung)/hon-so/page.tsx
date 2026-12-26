import type { Metadata } from 'next';
import HonSoLesson from '@/lessons/lop-5/toan/on-tap-bo-sung/hon-so/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('hon-so').title };

export default function Page() {
  return <HonSoLesson />;
}
