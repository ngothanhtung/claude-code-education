import type { Metadata } from 'next';
import TimHaiSoTongHieuTiLesson from '@/lessons/lop-5/toan/ti-so/tim-hai-so-tong-hieu-ti/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('tim-hai-so-tong-hieu-ti').title };

export default function Page() {
  return <TimHaiSoTongHieuTiLesson />;
}
