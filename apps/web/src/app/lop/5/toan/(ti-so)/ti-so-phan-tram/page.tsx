import type { Metadata } from 'next';
import TiSoPhanTramLesson from '@/lessons/lop-5/toan/ti-so/ti-so-phan-tram/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('ti-so-phan-tram').title };

export default function Page() {
  return <TiSoPhanTramLesson />;
}
