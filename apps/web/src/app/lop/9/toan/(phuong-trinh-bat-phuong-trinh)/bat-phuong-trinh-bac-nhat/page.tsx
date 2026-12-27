import type { Metadata } from 'next';
import BatPhuongTrinhLesson from '@/lessons/lop-9/toan/phuong-trinh-bat-phuong-trinh/bat-phuong-trinh-bac-nhat/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('bat-phuong-trinh-bac-nhat').title };

export default function Page() {
  return <BatPhuongTrinhLesson />;
}
