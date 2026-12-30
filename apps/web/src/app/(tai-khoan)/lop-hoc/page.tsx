import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CatalogHead } from '@/components/Catalog';
import ClassBook from '@/components/account/ClassBook';
import { REVISIONS } from '@/exams/revisions';

export const metadata: Metadata = { title: 'Lớp học' };

export default function ClassesPage() {
  return (
    <main className="sheet">
      <CatalogHead title="Lớp học" intro="Học sinh vào lớp bằng mã giáo viên đưa. Giáo viên xem được bài ôn tập các em làm từ lúc vào lớp." />
      <Suspense>
        <ClassBook revisions={REVISIONS} />
      </Suspense>
    </main>
  );
}
