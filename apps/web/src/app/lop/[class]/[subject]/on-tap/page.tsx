import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CatalogHead } from '@/components/Catalog';
import ExamList from '@/components/quiz/ExamList';
import { REVIEW } from '@/lib/exams';
import { SUBJECTS, getGrade, gradeByNo, subjectBySlug } from '@/lib/lessons';

type Props = { params: Promise<{ class: string; subject: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return SUBJECTS.filter((s) => REVIEW[s.id]).map((s) => ({ class: getGrade(s.grade).no, subject: s.slug }));
}

async function resolve(params: Props['params']) {
  const p = await params;
  const grade = gradeByNo(p.class);
  const subject = grade && subjectBySlug(grade.id, p.subject);
  return grade && subject ? { grade, subject } : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await resolve(params);
  return { title: r ? `Ôn tập cuối học kì – ${r.subject.title} ${r.grade.no}` : 'Không tìm thấy môn' };
}

/** Các đề ôn tập cuối học kì của một môn */
export default async function ReviewPage({ params }: Props) {
  const r = await resolve(params);
  const review = r && REVIEW[r.subject.id];
  if (!review) notFound();
  const { title, intro, source } = review;
  return (
    <main className="sheet">
      <CatalogHead title={title} intro={intro} />
      <ExamList subject={r.subject.id} />
      <footer className="sheet-foot">
        {source ?? `Nội dung chia theo thứ tự bài trong SGK.${r.subject.id === 'tieng-anh-9' ? '' : ' Trường dạy theo kế hoạch khác thì chọn chủ đề cần ôn trong phần Luyện tập.'}`}
      </footer>
    </main>
  );
}
