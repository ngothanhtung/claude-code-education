import type { Metadata } from 'next';
import TiLeBanDoLesson from '@/lessons/lop-5/toan/ti-so/ti-le-ban-do/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('ti-le-ban-do').title };

export default function Page() {
  return <TiLeBanDoLesson />;
}
