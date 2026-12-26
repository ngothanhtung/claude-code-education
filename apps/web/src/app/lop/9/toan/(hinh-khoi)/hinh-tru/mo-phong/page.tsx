import type { Metadata } from 'next';
import HinhTruLesson from '@/lessons/lop-9/toan/hinh-khoi/hinh-tru/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: `Mô phỏng: ${getLesson('hinh-tru').title}` };

export default function Page() {
  return <HinhTruLesson />;
}
