import type { Metadata } from 'next';
import Unit7Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-2/unit-7/Lesson';
import { getLesson } from '@/lib/lessons';
import { unitPart, unitPartParams } from '@/lib/unit-parts';

type Props = { params: Promise<{ phan: string }> };

export const dynamicParams = false;
export const generateStaticParams = unitPartParams;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${unitPart((await params).phan)?.name}, Unit 7: ${getLesson('unit-7').title}` };
}

export default async function Page({ params }: Props) {
  return <Unit7Lesson part={unitPart((await params).phan)?.id} />;
}
