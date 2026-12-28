import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Arrow, CatalogHead, TeacherTip, TopicIndex, TopicSections } from '@/components/Catalog';
import Link from 'next/link';
import { REVIEW, reviewHref } from '@/lib/exams';
import {
  SUBJECTS, getGrade, gradeByNo, hasSimulation, subjectBySlug, topicsOf,
} from '@/lib/lessons';

type Props = { params: Promise<{ class: string; subject: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return SUBJECTS.map((s) => ({ class: getGrade(s.grade).no, subject: s.slug }));
}

async function resolve(params: Props['params']) {
  const p = await params;
  const grade = gradeByNo(p.class);
  const subject = grade && subjectBySlug(grade.id, p.subject);
  return grade && subject ? { grade, subject } : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await resolve(params);
  return { title: r ? `${r.subject.title} ${r.grade.no} – Các chủ đề` : 'Không tìm thấy môn' };
}

/** Một môn: mục lục đánh số, rồi từng chủ đề theo thứ tự với các bài bên trong */
export default async function SubjectPage({ params }: Props) {
  const r = await resolve(params);
  if (!r) notFound();
  const { grade, subject } = r;
  const review = REVIEW[subject.id];
  const topics = topicsOf(subject.id).map((t) => t.id);

  return (
    <main className="sheet">
      <CatalogHead
        title={`${subject.title} ${grade.no}`}
        intro={subject.note || 'Chọn một chủ đề hoặc mở ngay một bài bên dưới.'}
      >
        <TopicIndex topics={topics} />
        {review && (
          <Link className="review-link" href={reviewHref(subject.id)}>
            <b>{review.title}</b>
            <Arrow />
          </Link>
        )}
      </CatalogHead>

      <TopicSections topics={topics} />

      <TeacherTip simulation={hasSimulation(subject.id)} />
    </main>
  );
}
