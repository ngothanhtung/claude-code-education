import type { Metadata } from 'next';
import Unit10Lesson from '@/lessons/lop-9/tieng-anh/tieng-anh-ki-2/unit-10/Lesson';
import { getLesson } from '@/lib/lessons';
import { unitPart, unitPartParams } from '@/lib/unit-parts';

type Props = { params: Promise<{ phan: string }> };

export const dynamicParams = false;
export const generateStaticParams = unitPartParams;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${unitPart((await params).phan)?.name}, Unit 10: ${getLesson('unit-10').title}` };
}

export default async function Page({ params }: Props) {
  return <Unit10Lesson part={unitPart((await params).phan)?.id} />;
}
