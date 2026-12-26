import type { Metadata } from 'next';
import NhanSoThapPhanLesson from '@/lessons/lop-5/toan/phep-tinh-so-thap-phan/nhan-so-thap-phan/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('nhan-so-thap-phan').title };

export default function Page() {
  return <NhanSoThapPhanLesson />;
}
