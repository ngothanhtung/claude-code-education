import Link from 'next/link';
import { classHref, subjectHref, topicHref, trailOf, type LessonSlug } from '@/lib/lessons';
import { getLessonTheory } from '@/lib/lesson-theory';
import { notFound } from 'next/navigation';
import FormulaIntro from './FormulaIntro';
import LessonNav from './LessonNav';
import { Rich } from './Tex';

export default function LessonTheoryPage({ slug }: { slug: LessonSlug }) {
  const theory = getLessonTheory(slug);
  if (!theory) notFound();
  const { lesson, topic, subject, grade } = trailOf(slug);

  return (
    <main className="theory-page">
      <header className="masthead">
        <div>
          <nav className="breadcrumb" aria-label="Vị trí bài học">
            <Link href={classHref(grade.id)}>{grade.title}</Link>
            <span aria-hidden="true">›</span>
            <Link href={subjectHref(subject.id)}>{subject.title}</Link>
            <span aria-hidden="true">›</span>
            <Link href={topicHref(topic.id)}>{topic.title}</Link>
          </nav>
          <h1>{lesson.title}</h1>
          <LessonNav current={slug} />
        </div>
      </header>

      <article className="theory-paper">
        <h2>Lý thuyết</h2>
        <p><Rich text={theory.definition} /></p>
        {theory.formulas.map((formula) => <FormulaIntro key={formula.title} {...formula} />)}
        <h2>Ví dụ</h2>
        <p><Rich text={theory.example} /></p>
        <Link className="btn btn-primary theory-next" href={`/${slug}/mo-phong`}>
          Mở mô phỏng
        </Link>
      </article>
    </main>
  );
}
