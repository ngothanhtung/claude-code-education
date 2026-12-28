import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CatalogHead, Tabs, TeacherTip } from '@/components/Catalog';
import {
  GRADES, classHref, gradeByNo, lessonCountOfSubject, lessonsOf, subjectHref, subjectsOf, topicHref, topicNo, topicsOf,
} from '@/lib/lessons';

type Props = { params: Promise<{ class: string }> };

/** Chỉ các lớp có trong GRADES; lớp khác trả 404 */
export const dynamicParams = false;

export function generateStaticParams() {
  return GRADES.map((g) => ({ class: g.no }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const grade = gradeByNo((await params).class);
  return { title: grade ? `${grade.title} – Các môn học` : 'Không tìm thấy lớp' };
}

/** Các môn của một lớp: trình bày như mục lục sách, mỗi chủ đề một dòng dẫn tới trang chủ đề */
export default async function ClassSubjectsPage({ params }: Props) {
  const grade = gradeByNo((await params).class);
  if (!grade) notFound();

  return (
    <main className="sheet">
      <CatalogHead
        title={`Mục lục ${grade.title.toLowerCase()}`}
        intro="Chọn chủ đề để xem các bài mô phỏng, hoặc chọn tên môn để xem cả môn."
      >
        <Tabs label="Chọn lớp" variant="grade"
          items={GRADES.map((g) => ({ key: g.id, label: g.title, href: classHref(g.id), current: g.id === grade.id }))} />
      </CatalogHead>

      <div className="book-toc">
        {subjectsOf(grade.id).map((s) => (
          <section key={s.id} id={s.id} className="toc-subject" aria-labelledby={`${s.id}-title`}>
            <h2 id={`${s.id}-title`}>
              <Link href={subjectHref(s.id)}>
                {s.title}
                <span className="toc-total">{lessonCountOfSubject(s.id)} bài</span>
              </Link>
            </h2>
            <ol>
              {topicsOf(s.id).map((t) => (
                <li key={t.id}>
                  <Link href={topicHref(t.id)}>
                    <span className="toc-no">{topicNo(t.id)}</span>
                    <span className="toc-title">{t.title}</span>
                    <span className="toc-dots" aria-hidden="true" />
                    <span className="toc-count">{lessonsOf(t.id).length} bài</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <TeacherTip />
    </main>
  );
}
