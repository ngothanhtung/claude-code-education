import type { Metadata } from 'next';
import Playground from '@/lab/Playground';

export const metadata: Metadata = { title: 'Playground', robots: { index: false } };

/** Trang nội bộ cho người phát triển Simulation Core; không có trong menu */
export default function Page() {
  return (
    <>
      <header className="tool-page-head">
        <h1>Simulation Playground</h1>
        <p>Thí nghiệm khai báo bằng JSON, chạy trên Simulation Core.</p>
      </header>
      <Playground />
    </>
  );
}
