import type { Metadata } from 'next';
import TacDungXoayChieuLesson from '@/lessons/lop-9/vat-ly/dien-tu/tac-dung-dong-dien-xoay-chieu/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('tac-dung-dong-dien-xoay-chieu').title };

export default function Page() {
  return <TacDungXoayChieuLesson />;
}
