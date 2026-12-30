import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CatalogHead } from '@/components/Catalog';
import AccountForm from '@/components/account/AccountForm';

export const metadata: Metadata = { title: 'Đặt mật khẩu mới' };

export default function NewPasswordPage() {
  return (
    <main className="sheet">
      <CatalogHead title="Đặt mật khẩu mới" intro="Bạn đang dùng mật khẩu tạm. Hãy đặt mật khẩu của riêng mình để dùng tiếp." />
      <Suspense>
        <AccountForm mode="replace" />
      </Suspense>
    </main>
  );
}
