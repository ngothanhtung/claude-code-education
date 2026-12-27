import type { Metadata } from 'next';
import BienDoiCanThucLesson from '@/lessons/lop-9/toan/can-bac-hai-can-bac-ba/bien-doi-can-thuc/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('bien-doi-can-thuc').title };

export default function Page() {
  return <BienDoiCanThucLesson />;
}
