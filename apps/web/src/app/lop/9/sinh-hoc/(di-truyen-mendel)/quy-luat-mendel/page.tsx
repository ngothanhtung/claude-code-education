import type { Metadata } from 'next';
import QuyLuatMendelLesson from '@/lessons/lop-9/sinh-hoc/di-truyen-mendel/quy-luat-mendel/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('quy-luat-mendel').title };

export default function Page() {
  return <QuyLuatMendelLesson />;
}
