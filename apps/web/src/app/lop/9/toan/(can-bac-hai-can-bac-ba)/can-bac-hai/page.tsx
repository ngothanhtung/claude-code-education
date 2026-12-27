import type { Metadata } from 'next';
import CanBacHaiLesson from '@/lessons/lop-9/toan/can-bac-hai-can-bac-ba/can-bac-hai/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('can-bac-hai').title };

export default function Page() {
  return <CanBacHaiLesson />;
}
