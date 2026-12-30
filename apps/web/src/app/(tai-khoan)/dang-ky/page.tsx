import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CatalogHead } from '@/components/Catalog';
import AccountForm from '@/components/account/AccountForm';

export const metadata: Metadata = { title: 'Đăng ký' };

export default function RegisterPage() {
  return (
    <main className="sheet">
      <CatalogHead title="Đăng ký" intro="Không cần email. Hãy nhớ tên đăng nhập và mật khẩu của mình." />
      <Suspense>
        <AccountForm mode="register" />
      </Suspense>
    </main>
  );
}
