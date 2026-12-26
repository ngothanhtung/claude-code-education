import type { Metadata } from 'next';
import PhanSoThapPhanLesson from '@/lessons/lop-5/toan/on-tap-bo-sung/phan-so-thap-phan/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('phan-so-thap-phan').title };

export default function Page() {
  return <PhanSoThapPhanLesson />;
}
