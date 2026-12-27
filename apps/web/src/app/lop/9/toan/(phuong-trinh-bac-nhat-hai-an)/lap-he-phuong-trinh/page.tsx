import type { Metadata } from 'next';
import LapHeLesson from '@/lessons/lop-9/toan/phuong-trinh-bac-nhat-hai-an/lap-he-phuong-trinh/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('lap-he-phuong-trinh').title };

export default function Page() {
  return <LapHeLesson />;
}
