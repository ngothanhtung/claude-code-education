import type { Metadata } from 'next';
import NhiemSacTheLesson from '@/lessons/lop-9/sinh-hoc/di-truyen-nhiem-sac-the/nhiem-sac-the/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('nhiem-sac-the').title };

export default function Page() {
  return <NhiemSacTheLesson />;
}
