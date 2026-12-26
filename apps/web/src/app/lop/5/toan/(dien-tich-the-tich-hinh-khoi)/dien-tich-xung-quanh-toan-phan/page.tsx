import type { Metadata } from 'next';
import DienTichXungQuanhToanPhanLesson from '@/lessons/lop-5/toan/dien-tich-the-tich-hinh-khoi/dien-tich-xung-quanh-toan-phan/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('dien-tich-xung-quanh-toan-phan').title };

export default function Page() {
  return <DienTichXungQuanhToanPhanLesson />;
}
