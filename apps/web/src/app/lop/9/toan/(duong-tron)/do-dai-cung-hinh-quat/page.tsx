import type { Metadata } from 'next';
import CungHinhQuatLesson from '@/lessons/lop-9/toan/duong-tron/do-dai-cung-hinh-quat/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('do-dai-cung-hinh-quat').title };

export default function Page() {
  return <CungHinhQuatLesson />;
}
