import type { Metadata } from 'next';
import TiSoLuongGiacLesson from '@/lessons/lop-9/toan/he-thuc-luong/ti-so-luong-giac/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('ti-so-luong-giac').title };

export default function Page() {
  return <TiSoLuongGiacLesson />;
}
