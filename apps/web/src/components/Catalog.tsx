import Link from 'next/link';
import type { ReactNode } from 'react';
import { LESSON_THUMBS } from '@/components/LessonThumbs';
import { Rich, ruleSep } from '@/components/Tex';
import { getTopic, lessonsOf, topicHref, type LessonSlug, type TopicId, lessonHref, sgkOf, topicNo, hasSimulation } from '@/lib/lessons';
import { getLessonTheory } from '@/lib/lesson-theory';

/**
 * Khối dùng chung cho các trang mục lục: /lop/<số>, /lop/<số>/<môn>, /lop/<số>/<môn>/chu-de/<chủ đề>.
 */

/** "SGK: Bài 25, 26" (môn bám mục lục sách) hoặc thứ tự trong chủ đề: "Bài 1" */
function lessonNo(slug: LessonSlug, index: number) {
  const sgk = sgkOf(slug);
  if (!sgk) return `Bài ${index + 1}`;
  return /^(Bài|Unit|Review)/.test(sgk) ? `SGK: ${sgk}` : sgk;
}

export interface Tab {
  key: string;
  label: ReactNode;
  href: string;
  current?: boolean;
}

/** Đầu trang: tiêu đề, lời dẫn, rồi các nút chuyển (lớp, chủ đề…) */
export function CatalogHead(props: { title: string; intro: string; children?: ReactNode }) {
  return (
    <header className="sheet-head">
      <h1>{props.title}</h1>
      <p>{props.intro}</p>
      {props.children}
    </header>
  );
}

/** Hàng nút chuyển: kiểu "pill" viền (lớp) hoặc kiểu nền nhạt (chủ đề) */
export function Tabs({ label, items, variant }: { label: string; items: Tab[]; variant: 'grade' | 'topic' }) {
  return (
    <nav className={variant === 'grade' ? 'grade-switch' : 'topic-jump'} aria-label={label}>
      {items.map((t) => (
        <Link key={t.key} href={t.href} aria-current={t.current ? 'page' : undefined}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

/** Danh sách thẻ bài của một chủ đề */
export function LessonCards({ topic }: { topic: TopicId }) {
  return (
    <ol className="lesson-list">
      {lessonsOf(topic).map((l, i) => (
        <li key={l.slug}>
          <Link className="lesson-card" href={lessonHref(l.slug)}>
            {LESSON_THUMBS[l.slug]}
            <div>
              <div className="lesson-no">{lessonNo(l.slug, i)}</div>
              <h4 className="lesson-title">{l.title}</h4>
              <p>{l.summary}</p>
              <span className="lesson-rule">
                <b>{l.rule.term}</b>
                {ruleSep(l.rule.text)}
                <Rich text={l.rule.text} />
              </span>
              <div className="lesson-open">
                {getLessonTheory(l.slug) || !hasSimulation(getTopic(topic).subject) ? 'Mở bài học' : 'Mở mô phỏng'}
                <Arrow />
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ol>
  );
}

export function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** simulation = false: môn không có hình minh họa chạy được */
export function TeacherTip({ simulation = true }: { simulation?: boolean }) {
  if (!simulation) {
    return (
      <footer className="sheet-foot">
        Gợi ý cho giáo viên: mở bài trên màn chiếu, cho học sinh tự chọn đáp án trước, rồi bấm <b>Hiện đáp án</b> để xem bài giải.
      </footer>
    );
  }
  return (
    <footer className="sheet-foot">
      Gợi ý cho giáo viên: mở bài trên màn chiếu, cho học sinh tự tính trước, rồi bấm nút phát để kiểm tra. Phím{' '}
      <b>Space</b> để chạy hoặc tạm dừng, <b>R</b> để làm lại.
    </footer>
  );
}

/** Các dòng mục lục kiểu sách (trang lớp và trang môn): số, tên chủ đề, dòng chấm, số bài */
export function TocList({ topics, hrefOf }: { topics: TopicId[]; hrefOf: (id: TopicId) => string }) {
  return (
    <ol className="toc-list">
      {topics.map((id) => (
        <li key={id}>
          <Link href={hrefOf(id)}>
            <span className="toc-no">{topicNo(id)}</span>
            <span className="toc-title">{getTopic(id).title}</span>
            <span className="toc-dots" aria-hidden="true" />
            <span className="toc-count">{lessonsOf(id).length} bài</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** Mục lục đầu trang môn: giống trang lớp, nhưng bấm để cuộn tới chủ đề trong trang */
export function TopicIndex({ topics }: { topics: TopicId[] }) {
  return (
    <nav className="book-toc topic-index" aria-label="Mục lục chủ đề">
      <TocList topics={topics} hrefOf={(id) => `#${id}`} />
    </nav>
  );
}

/** Dòng ghi nhớ dưới tên bài: bỏ tên quy tắc khi tên bài đã nói rồi ("Hỗn số: …" dưới bài "Hỗn số") */
function MiniRule({ title, term, text }: { title: string; term: string; text: string }) {
  const sep = ruleSep(text);
  if (sep === ': ' && title.toLowerCase().includes(term.toLowerCase())) {
    return <Rich text={text.charAt(0).toUpperCase() + text.slice(1)} />;
  }
  return (
    <>
      <b>{term}</b>
      {sep}
      <Rich text={text} />
    </>
  );
}

/** Trang một môn: các chủ đề xếp từ trên xuống theo thứ tự, mỗi bài một dòng */
export function TopicSections({ topics }: { topics: TopicId[] }) {
  return (
    <div className="topic-sections">
      {topics.map((id) => {
        const topic = getTopic(id);
        const lessons = lessonsOf(id);
        return (
          <section key={id} id={id} className="topic-section" aria-labelledby={`${id}-title`}>
            <header className="topic-section-head">
              <span className="topic-section-no" aria-hidden="true">{topicNo(id)}</span>
              <h2 id={`${id}-title`}>
                <Link href={topicHref(id)}>{topic.title}</Link>
              </h2>
              <span className="topic-section-count">{lessons.length} bài</span>
              <p>{topic.intro}</p>
            </header>
            <ol className="topic-section-lessons">
              {lessons.map((l, i) => (
                <li key={l.slug}>
                  <Link className="mini-lesson" href={lessonHref(l.slug)}>
                    <span className="mini-thumb">{LESSON_THUMBS[l.slug]}</span>
                    <span className="mini-text">
                      <span className="lesson-no">{lessonNo(l.slug, i)}</span>
                      <span className="mini-title">{l.title}</span>
                      <span className="mini-rule">
                        <MiniRule title={l.title} term={l.rule.term} text={l.rule.text} />
                      </span>
                    </span>
                    <Arrow />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
