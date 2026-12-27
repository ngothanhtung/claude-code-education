import type { Metadata } from 'next';
import TaiBanPhienMaLesson from '@/lessons/lop-9/sinh-hoc/di-truyen-mendel/tai-ban-phien-ma/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('tai-ban-phien-ma').title };

export default function Page() {
  return <TaiBanPhienMaLesson />;
}
