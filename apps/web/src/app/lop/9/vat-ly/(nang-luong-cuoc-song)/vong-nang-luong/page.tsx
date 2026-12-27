import type { Metadata } from 'next';
import VongNangLuongLesson from '@/lessons/lop-9/vat-ly/nang-luong-cuoc-song/vong-nang-luong/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('vong-nang-luong').title };

export default function Page() {
  return <VongNangLuongLesson />;
}
