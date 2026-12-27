import type { Metadata } from 'next';
import GhepNhomLesson from '@/lessons/lop-9/toan/tan-so/tan-so-ghep-nhom/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('tan-so-ghep-nhom').title };

export default function Page() {
  return <GhepNhomLesson />;
}
