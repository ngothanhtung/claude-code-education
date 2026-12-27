import type { Metadata } from 'next';
import HinhCauLesson from '@/lessons/lop-9/toan/hinh-khoi/hinh-cau/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('hinh-cau').title };

export default function Page() {
  return <HinhCauLesson />;
}
