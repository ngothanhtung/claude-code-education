import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CatalogHead } from '@/components/Catalog';
import AccountForm from '@/components/account/AccountForm';

export const metadata: Metadata = { title: 'Đăng nhập' };

export default function SignInPage() {
  return (
    <main className="sheet">
      <CatalogHead title="Đăng nhập" intro="Đăng nhập để kết quả luyện đề và thi thử được ghi vào nhật ký của bạn." />
      <Suspense>
        <AccountForm mode="login" />
      </Suspense>
    </main>
  );
}
