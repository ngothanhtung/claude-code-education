'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { TERM_NAME, examHref, examKey, examsOf, type Exam } from '@/lib/exams';
import type { SubjectId } from '@/lib/lessons';
import { useAccount } from '@/components/account-context';

/** Danh sách đề của môn; đề đã làm có ghi chú đọc từ bài làm lưu trên máy */
export default function ExamList({ subject }: { subject: SubjectId }) {
  const exams = examsOf(subject);
  const { account } = useAccount();
  const [notes, setNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    if (account === undefined) return;
    const out: Record<string, string> = {};
    for (const e of examsOf(subject)) {
      try {
        const s = JSON.parse(localStorage.getItem(examKey(e, account?.id)) ?? 'null');
        if (s?.trial?.done) out[e.slug] = 'Đã thi thử';
        else if (s?.practice?.checked?.length) out[e.slug] = `Đã làm ${s.practice.checked.length} câu`;
      } catch {
        // không đọc được thì bỏ qua ghi chú
      }
    }
    setNotes(out);
  }, [subject, account]);

  const list = (items: Exam[], label: (e: Exam) => string) => (
    <ol className="exam-grid">
      {items.map((e) => (
        <li key={e.slug}>
          <Link href={examHref(e)}>
            <b>{label(e)}</b>
            <span className="exam-meta">{notes[e.slug] ?? 'Chưa làm'}</span>
          </Link>
        </li>
      ))}
    </ol>
  );

  const terms = ([1, 2] as const).map((t) => ({ t, items: exams.filter((e) => e.term === t) })).filter((g) => g.items.length);
  if (terms.length < 2) return list(exams, (e) => e.nav);
  return terms.map(({ t, items }) => (
    <section key={t} className="exam-term" aria-labelledby={`hoc-ki-${t}`}>
      <h2 id={`hoc-ki-${t}`}>{TERM_NAME[t]}</h2>
      <p>{items[0].scope}. Mỗi đề {items[0].minutes} phút.</p>
      {list(items, (e) => e.nav.split(' – ')[1])}
    </section>
  ));
}
