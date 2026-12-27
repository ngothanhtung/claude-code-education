import type { Metadata } from 'next';
import XacSuatLesson from '@/lessons/lop-9/toan/xac-suat/xac-suat-bien-co/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('xac-suat-bien-co').title };

export default function Page() {
  return <XacSuatLesson />;
}
