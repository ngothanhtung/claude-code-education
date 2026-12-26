import type { Metadata } from 'next';
import SoSanhSoThapPhanLesson from '@/lessons/lop-5/toan/so-thap-phan/so-sanh-so-thap-phan/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('so-sanh-so-thap-phan').title };

export default function Page() {
  return <SoSanhSoThapPhanLesson />;
}
