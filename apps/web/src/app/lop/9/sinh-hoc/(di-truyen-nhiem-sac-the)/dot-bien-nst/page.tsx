import type { Metadata } from 'next';
import DotBienNstLesson from '@/lessons/lop-9/sinh-hoc/di-truyen-nhiem-sac-the/dot-bien-nst/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('dot-bien-nst').title };

export default function Page() {
  return <DotBienNstLesson />;
}
