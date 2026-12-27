import type { Metadata } from 'next';
import BatDangThucLesson from '@/lessons/lop-9/toan/phuong-trinh-bat-phuong-trinh/bat-dang-thuc/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('bat-dang-thuc').title };

export default function Page() {
  return <BatDangThucLesson />;
}
