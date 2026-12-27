import type { Metadata } from 'next';
import LapPhuongTrinhLesson from '@/lessons/lop-9/toan/ham-so-phuong-trinh-bac-hai/lap-phuong-trinh/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('lap-phuong-trinh').title };

export default function Page() {
  return <LapPhuongTrinhLesson />;
}
