import type { Metadata } from 'next';
import GiaiHeLesson from '@/lessons/lop-9/toan/phuong-trinh-bac-nhat-hai-an/giai-he-phuong-trinh/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('giai-he-phuong-trinh').title };

export default function Page() {
  return <GiaiHeLesson />;
}
