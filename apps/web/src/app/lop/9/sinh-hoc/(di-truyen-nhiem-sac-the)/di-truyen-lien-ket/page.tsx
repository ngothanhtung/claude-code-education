import type { Metadata } from 'next';
import DiTruyenLienKetLesson from '@/lessons/lop-9/sinh-hoc/di-truyen-nhiem-sac-the/di-truyen-lien-ket/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('di-truyen-lien-ket').title };

export default function Page() {
  return <DiTruyenLienKetLesson />;
}
