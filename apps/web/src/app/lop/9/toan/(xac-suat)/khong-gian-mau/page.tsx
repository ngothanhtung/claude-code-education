import type { Metadata } from 'next';
import KhongGianMauLesson from '@/lessons/lop-9/toan/xac-suat/khong-gian-mau/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('khong-gian-mau').title };

export default function Page() {
  return <KhongGianMauLesson />;
}
