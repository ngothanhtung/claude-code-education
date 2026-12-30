import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CatalogHead } from '@/components/Catalog';
import LogBook from '@/components/account/LogBook';
import { REVISIONS } from '@/exams/revisions';

export const metadata: Metadata = { title: 'Nhật ký' };

export default function LogPage() {
  return (
    <main className="sheet">
      <CatalogHead title="Nhật ký" intro="Các câu bạn đã kiểm tra khi luyện đề và các lượt thi thử đã nộp, mới nhất ở trên." />
      <Suspense>
        <LogBook revisions={REVISIONS} />
      </Suspense>
    </main>
  );
}
