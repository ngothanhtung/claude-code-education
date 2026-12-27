import type { Metadata } from 'next';
import PhuongTrinhBacHaiLesson from '@/lessons/lop-9/toan/ham-so-phuong-trinh-bac-hai/phuong-trinh-bac-hai/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('phuong-trinh-bac-hai').title };

export default function Page() {
  return <PhuongTrinhBacHaiLesson />;
}
