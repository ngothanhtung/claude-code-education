import type { Metadata } from 'next';
import TuGiacNoiTiepLesson from '@/lessons/lop-9/toan/ngoai-tiep-noi-tiep/tu-giac-noi-tiep/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('tu-giac-noi-tiep').title };

export default function Page() {
  return <TuGiacNoiTiepLesson />;
}
