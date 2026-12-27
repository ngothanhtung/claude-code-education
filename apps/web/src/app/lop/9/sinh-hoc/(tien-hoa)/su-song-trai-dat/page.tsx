import type { Metadata } from 'next';
import SuSongTraiDatLesson from '@/lessons/lop-9/sinh-hoc/tien-hoa/su-song-trai-dat/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('su-song-trai-dat').title };

export default function Page() {
  return <SuSongTraiDatLesson />;
}
