import type { Metadata } from 'next';
import DichMaLesson from '@/lessons/lop-9/sinh-hoc/di-truyen-mendel/dich-ma/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('dich-ma').title };

export default function Page() {
  return <DichMaLesson />;
}
