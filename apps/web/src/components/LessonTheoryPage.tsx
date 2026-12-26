import Link from 'next/link';
import { getLesson, simulationHref, type LessonSlug } from '@/lib/lessons';
import { getLessonTheory } from '@/lib/lesson-theory';
import { notFound } from 'next/navigation';
import FormulaIntro from './FormulaIntro';
import LessonTabs from './LessonTabs';
import { Rich } from './Tex';

export default function LessonTheoryPage({ slug }: { slug: LessonSlug }) {
  const theory = getLessonTheory(slug);
  if (!theory) notFound();
  const lesson = getLesson(slug);

  return (
    <main className="theory-page">
      <header className="masthead">
        <div>
          <h1>{lesson.title}</h1>
          <LessonTabs slug={slug} current="theory" />
        </div>
      </header>

      <article className="theory-paper">
        <h2>Lý thuyết</h2>
        <p><Rich text={theory.definition} /></p>
        {theory.formulas.map((formula) => <FormulaIntro key={formula.title} {...formula} />)}
        <h2>Ví dụ</h2>
        <p><Rich text={theory.example} /></p>
        <Link className="btn btn-primary theory-next" href={simulationHref(slug)}>
          Mở mô phỏng
        </Link>
      </article>
    </main>
  );
}
