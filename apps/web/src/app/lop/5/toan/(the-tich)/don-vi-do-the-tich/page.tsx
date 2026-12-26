import type { Metadata } from 'next';
import DonViDoTheTichLesson from '@/lessons/lop-5/toan/the-tich/don-vi-do-the-tich/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('don-vi-do-the-tich').title };

export default function Page() {
  return <DonViDoTheTichLesson />;
}
