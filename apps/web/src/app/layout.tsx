import type { Metadata } from 'next';
import type { CSSProperties, ReactNode } from 'react';
import 'katex/dist/katex.min.css';
import { AccountProvider, PasswordGate } from '@/components/account-context';
import { AppSidebar } from '@/components/app-sidebar';
import { LessonSlotProvider } from '@/components/LessonSidebar';
import { SiteHeader } from '@/components/site-header';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ToolsProvider } from '@/components/tools-context';
import { bookFont, uiFont } from './fonts';
import './shadcn.css';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'SimBook – Vở mô phỏng: Toán lớp 5, Vật lý và Hóa học lớp 9',
    template: '%s – SimBook',
  },
  applicationName: 'SimBook',
  description:
    'Mô phỏng tương tác cho Toán lớp 5 (chuyển động, đo lường), Vật lý lớp 9 (năng lượng, quang học, điện học) và Hóa học lớp 9.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={`${uiFont.variable} ${bookFont.variable}`}>
      <body>
        {/* ToolsProvider: cửa sổ Máy tính + Bảng tuần hoàn dùng chung cho mọi trang. Mục lục theo block sidebar-07 của shadcn/ui: mặc định mở vì chứa Bài tập và Dạng đề; thu gọn thành dải icon (Ctrl/⌘ + B) khi trình chiếu */}
        <TooltipProvider delayDuration={0}>
          <AccountProvider>
          <PasswordGate />
          <ToolsProvider>
            <SidebarProvider style={{ '--sidebar-width': '17.5rem' } as CSSProperties}>
              <LessonSlotProvider>
                <AppSidebar />
                <SidebarInset className="bg-transparent">
                  <SiteHeader />
                  <div className="page-body">{children}</div>
                </SidebarInset>
              </LessonSlotProvider>
            </SidebarProvider>
          </ToolsProvider>
          </AccountProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
