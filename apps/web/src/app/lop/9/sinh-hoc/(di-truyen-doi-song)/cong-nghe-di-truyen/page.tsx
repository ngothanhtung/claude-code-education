import type { Metadata } from 'next';
import CongNgheDiTruyenLesson from '@/lessons/lop-9/sinh-hoc/di-truyen-doi-song/cong-nghe-di-truyen/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('cong-nghe-di-truyen').title };

export default function Page() {
  return <CongNgheDiTruyenLesson />;
}
