import type { Metadata } from 'next';
import DuongThangDuongTronLesson from '@/lessons/lop-9/toan/duong-tron/duong-thang-duong-tron/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('duong-thang-duong-tron').title };

export default function Page() {
  return <DuongThangDuongTronLesson />;
}
