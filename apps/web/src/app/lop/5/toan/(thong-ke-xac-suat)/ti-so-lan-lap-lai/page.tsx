import type { Metadata } from 'next';
import TiSoLanLapLaiLesson from '@/lessons/lop-5/toan/thong-ke-xac-suat/ti-so-lan-lap-lai/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('ti-so-lan-lap-lai').title };

export default function Page() {
  return <TiSoLanLapLaiLesson />;
}
