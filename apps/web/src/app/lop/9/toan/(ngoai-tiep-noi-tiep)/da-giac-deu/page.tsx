import type { Metadata } from 'next';
import DaGiacDeuLesson from '@/lessons/lop-9/toan/ngoai-tiep-noi-tiep/da-giac-deu/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('da-giac-deu').title };

export default function Page() {
  return <DaGiacDeuLesson />;
}
