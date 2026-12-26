import type { Metadata } from 'next';
import CongTruSoThapPhanLesson from '@/lessons/lop-5/toan/phep-tinh-so-thap-phan/cong-tru-so-thap-phan/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('cong-tru-so-thap-phan').title };

export default function Page() {
  return <CongTruSoThapPhanLesson />;
}
