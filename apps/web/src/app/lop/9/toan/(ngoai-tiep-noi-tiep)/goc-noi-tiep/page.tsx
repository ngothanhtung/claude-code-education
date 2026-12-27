import type { Metadata } from 'next';
import GocNoiTiepLesson from '@/lessons/lop-9/toan/ngoai-tiep-noi-tiep/goc-noi-tiep/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('goc-noi-tiep').title };

export default function Page() {
  return <GocNoiTiepLesson />;
}
