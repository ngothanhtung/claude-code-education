import type { Metadata } from 'next';
import LamTronSoThapPhanLesson from '@/lessons/lop-5/toan/so-thap-phan/lam-tron-so-thap-phan/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('lam-tron-so-thap-phan').title };

export default function Page() {
  return <LamTronSoThapPhanLesson />;
}
