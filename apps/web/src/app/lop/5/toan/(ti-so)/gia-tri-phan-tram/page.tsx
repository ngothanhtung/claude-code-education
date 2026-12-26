import type { Metadata } from 'next';
import GiaTriPhanTramLesson from '@/lessons/lop-5/toan/ti-so/gia-tri-phan-tram/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('gia-tri-phan-tram').title };

export default function Page() {
  return <GiaTriPhanTramLesson />;
}
