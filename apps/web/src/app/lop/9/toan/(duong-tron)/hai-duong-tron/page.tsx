import type { Metadata } from 'next';
import HaiDuongTronLesson from '@/lessons/lop-9/toan/duong-tron/hai-duong-tron/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('hai-duong-tron').title };

export default function Page() {
  return <HaiDuongTronLesson />;
}
