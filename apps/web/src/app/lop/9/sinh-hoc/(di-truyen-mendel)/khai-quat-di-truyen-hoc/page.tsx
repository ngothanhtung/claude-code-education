import type { Metadata } from 'next';
import KhaiQuatDiTruyenHocLesson from '@/lessons/lop-9/sinh-hoc/di-truyen-mendel/khai-quat-di-truyen-hoc/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('khai-quat-di-truyen-hoc').title };

export default function Page() {
  return <KhaiQuatDiTruyenHocLesson />;
}
