import type { Metadata } from 'next';
import CoCheTienHoaLesson from '@/lessons/lop-9/sinh-hoc/tien-hoa/co-che-tien-hoa/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('co-che-tien-hoa').title };

export default function Page() {
  return <CoCheTienHoaLesson />;
}
