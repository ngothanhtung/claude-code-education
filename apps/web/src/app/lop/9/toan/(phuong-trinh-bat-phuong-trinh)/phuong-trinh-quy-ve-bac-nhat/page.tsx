import type { Metadata } from 'next';
import QuyVeBacNhatLesson from '@/lessons/lop-9/toan/phuong-trinh-bat-phuong-trinh/phuong-trinh-quy-ve-bac-nhat/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('phuong-trinh-quy-ve-bac-nhat').title };

export default function Page() {
  return <QuyVeBacNhatLesson />;
}
