import type { Metadata } from 'next';
import CongTruPhanSoLesson from '@/lessons/lop-5/toan/on-tap-bo-sung/cong-tru-phan-so/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('cong-tru-phan-so').title };

export default function Page() {
  return <CongTruPhanSoLesson />;
}
