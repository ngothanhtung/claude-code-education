import type { Metadata } from 'next';
import NucleicAcidGeneLesson from '@/lessons/lop-9/sinh-hoc/di-truyen-mendel/nucleic-acid-gene/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('nucleic-acid-gene').title };

export default function Page() {
  return <NucleicAcidGeneLesson />;
}
