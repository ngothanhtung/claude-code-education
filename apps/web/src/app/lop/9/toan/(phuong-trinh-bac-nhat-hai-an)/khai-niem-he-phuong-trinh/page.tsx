import type { Metadata } from 'next';
import KhaiNiemHeLesson from '@/lessons/lop-9/toan/phuong-trinh-bac-nhat-hai-an/khai-niem-he-phuong-trinh/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('khai-niem-he-phuong-trinh').title };

export default function Page() {
  return <KhaiNiemHeLesson />;
}
