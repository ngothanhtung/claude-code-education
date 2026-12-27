import type { Metadata } from 'next';
import DoTieuCuLesson from '@/lessons/lop-9/vat-ly/quang-hoc/do-tieu-cu/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('do-tieu-cu').title };

export default function Page() {
  return <DoTieuCuLesson />;
}
