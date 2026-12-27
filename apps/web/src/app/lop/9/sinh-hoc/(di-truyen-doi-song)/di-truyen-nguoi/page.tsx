import type { Metadata } from 'next';
import DiTruyenNguoiLesson from '@/lessons/lop-9/sinh-hoc/di-truyen-doi-song/di-truyen-nguoi/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('di-truyen-nguoi').title };

export default function Page() {
  return <DiTruyenNguoiLesson />;
}
