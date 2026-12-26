import type { Metadata } from 'next';
import ChiaSoThapPhanLesson from '@/lessons/lop-5/toan/phep-tinh-so-thap-phan/chia-so-thap-phan/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('chia-so-thap-phan').title };

export default function Page() {
  return <ChiaSoThapPhanLesson />;
}
