import type { Metadata } from 'next';
import MoDauDuongTronLesson from '@/lessons/lop-9/toan/duong-tron/mo-dau-duong-tron/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('mo-dau-duong-tron').title };

export default function Page() {
  return <MoDauDuongTronLesson />;
}
