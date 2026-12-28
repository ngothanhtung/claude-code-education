import type { Metadata } from 'next';
import Unit1Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-1/unit-1/Lesson';
import { getLesson } from '@/lib/lessons';
import { unitPart, unitPartParams } from '@/lib/unit-parts';

type Props = { params: Promise<{ phan: string }> };

export const dynamicParams = false;
export const generateStaticParams = unitPartParams;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${unitPart((await params).phan)?.name}, Unit 1: ${getLesson('unit-1').title}` };
}

export default async function Page({ params }: Props) {
  return <Unit1Lesson part={unitPart((await params).phan)?.id} />;
}
