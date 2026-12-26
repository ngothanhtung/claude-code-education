import Link from 'next/link';
import { lessonHref, simulationHref, type LessonSlug } from '@/lib/lessons';

/** Hai phần của một bài có lý thuyết, đặt dưới tên bài */
export default function LessonTabs({ slug, current }: { slug: LessonSlug; current: 'theory' | 'simulation' }) {
  const tabs = [
    { key: 'theory', href: lessonHref(slug), label: 'Lý thuyết' },
    { key: 'simulation', href: simulationHref(slug), label: 'Mô phỏng và bài tập' },
  ];
  return (
    <nav className="lesson-tabs" aria-label="Các phần của bài">
      {tabs.map((t) => (
        <Link key={t.key} href={t.href} aria-current={t.key === current ? 'page' : undefined}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
