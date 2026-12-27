import type { Metadata } from 'next';
import CanBacBaLesson from '@/lessons/lop-9/toan/can-bac-hai-can-bac-ba/can-bac-ba/Lesson';
import { getLesson } from '@/lib/lessons';

export const metadata: Metadata = { title: getLesson('can-bac-ba').title };

export default function Page() {
  return <CanBacBaLesson />;
}
