import type { Metadata } from 'next';
import Unit9Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-2/unit-9/Lesson';
import { getLesson } from '@/lib/lessons';
import { unitPart, unitPartParams } from '@/lib/unit-parts';

type Props = { params: Promise<{ phan: string }> };

export const dynamicParams = false;
export const generateStaticParams = unitPartParams;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${unitPart((await params).phan)?.name}, Unit 9: ${getLesson('unit-9').title}` };
}

export default async function Page({ params }: Props) {
  return <Unit9Lesson part={unitPart((await params).phan)?.id} />;
}
