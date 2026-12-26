import type { Metadata } from 'next';
import DoiDonViLesson from '@/lessons/lop-5/toan/don-vi-dien-tich/doi-don-vi-do/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('doi-don-vi-do').title };

export default function Page() {
  return <DoiDonViLesson />;
}
