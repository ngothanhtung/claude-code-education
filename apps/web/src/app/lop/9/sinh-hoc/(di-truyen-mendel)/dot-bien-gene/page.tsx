import type { Metadata } from 'next';
import DotBienGeneLesson from '@/lessons/lop-9/sinh-hoc/di-truyen-mendel/dot-bien-gene/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('dot-bien-gene').title };

export default function Page() {
  return <DotBienGeneLesson />;
}
