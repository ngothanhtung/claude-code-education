import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Quiz from '@/components/quiz/Quiz';
import { examData } from '@/exams';
import { EXAMS, REVIEW, examBySlug } from '@/lib/exams';
import { getGrade, getSubject, gradeByNo, subjectBySlug } from '@/lib/lessons';
import { revision } from '@/lib/quiz';

type Props = { params: Promise<{ class: string; subject: string; exam: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return EXAMS.map((e) => {
    const s = getSubject(e.subject);
    return { class: getGrade(s.grade).no, subject: s.slug, exam: e.slug };
  });
}

async function resolve(params: Props['params']) {
  const p = await params;
  const grade = gradeByNo(p.class);
  const subject = grade && subjectBySlug(grade.id, p.subject);
  const exam = subject && examBySlug(subject.id, p.exam);
  return grade && subject && exam ? { grade, subject, exam } : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await resolve(params);
  return { title: r ? `${r.exam.title} – ${r.subject.title} ${r.grade.no}` : 'Không tìm thấy đề' };
}

/** Một đề ôn tập: nội dung đề chỉ nằm trong trang của đề đó */
export default async function ExamPage({ params }: Props) {
  const r = await resolve(params);
  if (!r) notFound();
  const data = examData(r.exam);
  return <Quiz key={r.exam.slug} exam={r.exam} data={data} rev={revision(data)} source={REVIEW[r.subject.id]?.source} />;
}
