import type { Metadata } from 'next';
import NhanChia101001000Lesson from '@/lessons/lop-5/toan/phep-tinh-so-thap-phan/nhan-chia-10-100-1000/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('nhan-chia-10-100-1000').title };

export default function Page() {
  return <NhanChia101001000Lesson />;
}
