import type { Metadata } from 'next';
import DuongTronTamGiacLesson from '@/lessons/lop-9/toan/ngoai-tiep-noi-tiep/duong-tron-tam-giac/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('duong-tron-tam-giac').title };

export default function Page() {
  return <DuongTronTamGiacLesson />;
}
