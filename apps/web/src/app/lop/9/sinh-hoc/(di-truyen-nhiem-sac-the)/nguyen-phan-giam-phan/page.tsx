import type { Metadata } from 'next';
import NguyenPhanGiamPhanLesson from '@/lessons/lop-9/sinh-hoc/di-truyen-nhiem-sac-the/nguyen-phan-giam-phan/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('nguyen-phan-giam-phan').title };

export default function Page() {
  return <NguyenPhanGiamPhanLesson />;
}
