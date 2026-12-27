import type { Metadata } from 'next';
import HeThucCanhGocLesson from '@/lessons/lop-9/toan/he-thuc-luong/he-thuc-canh-goc/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('he-thuc-canh-goc').title };

export default function Page() {
  return <HeThucCanhGocLesson />;
}
