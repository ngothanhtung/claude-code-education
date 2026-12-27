import type { Metadata } from 'next';
import NangLuongTaiTaoLesson from '@/lessons/lop-9/vat-ly/nang-luong-cuoc-song/nang-luong-tai-tao/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('nang-luong-tai-tao').title };

export default function Page() {
  return <NangLuongTaiTaoLesson />;
}
