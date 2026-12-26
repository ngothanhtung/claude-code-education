import type { Metadata } from 'next';
import SoDoThoiGianLesson from '@/lessons/lop-5/toan/chuyen-dong/so-do-thoi-gian/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('so-do-thoi-gian').title };

export default function Page() {
  return <SoDoThoiGianLesson />;
}
