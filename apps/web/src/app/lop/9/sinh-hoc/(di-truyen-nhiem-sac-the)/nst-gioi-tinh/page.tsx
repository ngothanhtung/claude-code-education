import type { Metadata } from 'next';
import NstGioiTinhLesson from '@/lessons/lop-9/sinh-hoc/di-truyen-nhiem-sac-the/nst-gioi-tinh/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('nst-gioi-tinh').title };

export default function Page() {
  return <NstGioiTinhLesson />;
}
