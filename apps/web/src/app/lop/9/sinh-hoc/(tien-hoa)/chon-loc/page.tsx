import type { Metadata } from 'next';
import ChonLocLesson from '@/lessons/lop-9/sinh-hoc/tien-hoa/chon-loc/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('chon-loc').title };

export default function Page() {
  return <ChonLocLesson />;
}
