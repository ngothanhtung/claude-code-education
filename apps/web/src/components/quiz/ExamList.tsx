'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Arrow } from '@/components/Catalog';
import { examHref, examKey, examsOf } from '@/lib/exams';
import type { SubjectId } from '@/lib/lessons';

/** Danh sách đề của môn; đề đã làm có ghi chú đọc từ bài làm lưu trên máy */
export default function ExamList({ subject }: { subject: SubjectId }) {
  const exams = examsOf(subject);
  const [notes, setNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    const out: Record<string, string> = {};
    for (const e of examsOf(subject)) {
      try {
        const s = JSON.parse(localStorage.getItem(examKey(e)) ?? 'null');
        if (s?.trial?.done) out[e.slug] = 'Đã thi thử';
        else if (s?.practice?.checked?.length) out[e.slug] = `Đã làm ${s.practice.checked.length} câu`;
      } catch {
        // không đọc được thì bỏ qua ghi chú
      }
    }
    setNotes(out);
  }, [subject]);

  const many = exams.length > 4;
  return (
    <ol className={many ? 'exam-grid' : 'exam-list'}>
      {exams.map((e) => (
        <li key={e.slug}>
          <Link href={examHref(e)}>
            <b>{e.nav}</b>
            {!many && <span>{e.scope}</span>}
            {!many && <span className="exam-meta">24 câu · {e.minutes} phút{notes[e.slug] ? ` · ${notes[e.slug]}` : ''}</span>}
            {many && <span className="exam-meta">{notes[e.slug] ?? 'Chưa làm'}</span>}
            {!many && <Arrow />}
          </Link>
        </li>
      ))}
    </ol>
  );
}
