import type { Metadata } from 'next';
import BieuDoHinhQuatTronLesson from '@/lessons/lop-5/toan/thong-ke-xac-suat/bieu-do-hinh-quat-tron/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('bieu-do-hinh-quat-tron').title };

export default function Page() {
  return <BieuDoHinhQuatTronLesson />;
}
