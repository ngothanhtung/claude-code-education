import type { Metadata } from 'next';
import Unit6Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-1/unit-6/Lesson';
import { getLesson } from '@/lib/lessons';
import { unitPart, unitPartParams } from '@/lib/unit-parts';

type Props = { params: Promise<{ phan: string }> };

export const dynamicParams = false;
export const generateStaticParams = unitPartParams;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${unitPart((await params).phan)?.name}, Unit 6: ${getLesson('unit-6').title}` };
}

export default async function Page({ params }: Props) {
  return <Unit6Lesson part={unitPart((await params).phan)?.id} />;
}
