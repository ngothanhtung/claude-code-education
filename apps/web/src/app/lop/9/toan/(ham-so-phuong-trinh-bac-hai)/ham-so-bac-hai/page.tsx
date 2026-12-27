import type { Metadata } from 'next';
import HamSoBacHaiLesson from '@/lessons/lop-9/toan/ham-so-phuong-trinh-bac-hai/ham-so-bac-hai/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('ham-so-bac-hai').title };

export default function Page() {
  return <HamSoBacHaiLesson />;
}
