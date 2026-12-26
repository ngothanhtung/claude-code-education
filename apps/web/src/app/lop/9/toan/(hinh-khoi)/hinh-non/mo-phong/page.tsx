import type { Metadata } from 'next';
import HinhNonLesson from '@/lessons/lop-9/toan/hinh-khoi/hinh-non/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: `Mô phỏng: ${getLesson('hinh-non').title}` };

export default function Page() {
  return <HinhNonLesson />;
}
