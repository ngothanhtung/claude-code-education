import type { Metadata } from 'next';
import KhaiNiemSoThapPhanLesson from '@/lessons/lop-5/toan/so-thap-phan/khai-niem-so-thap-phan/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('khai-niem-so-thap-phan').title };

export default function Page() {
  return <KhaiNiemSoThapPhanLesson />;
}
