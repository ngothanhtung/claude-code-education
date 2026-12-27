import type { Metadata } from 'next';
import KhaiCanLesson from '@/lessons/lop-9/toan/can-bac-hai-can-bac-ba/khai-can-nhan-chia/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('khai-can-nhan-chia').title };

export default function Page() {
  return <KhaiCanLesson />;
}
