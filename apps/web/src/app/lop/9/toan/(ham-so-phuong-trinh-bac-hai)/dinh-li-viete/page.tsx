import type { Metadata } from 'next';
import VieteLesson from '@/lessons/lop-9/toan/ham-so-phuong-trinh-bac-hai/dinh-li-viete/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('dinh-li-viete').title };

export default function Page() {
  return <VieteLesson />;
}
