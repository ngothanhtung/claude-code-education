'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { CircleUserRoundIcon, LogOutIcon, NotebookTextIcon, UsersRoundIcon } from 'lucide-react';
import { signInHref, useAccount } from '@/components/account-context';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { NO_API } from '@/lib/api';

/** Góc phải thanh trên cùng: đăng nhập, hoặc họ tên với Nhật ký, Lớp học và Đăng xuất */
export default function AccountMenu() {
  const path = usePathname() ?? '/';
  const { account, leave } = useAccount();
  const [failed, setFailed] = useState(false);
  if (NO_API || account === undefined) return null;
  if (!account) {
    const here = path.startsWith('/dang-') || path === '/doi-mat-khau' ? '/' : path;
    return (
      <Link className="site-account" href={signInHref(here)}>
        <CircleUserRoundIcon size={18} aria-hidden="true" />
        <span>Đăng nhập</span>
      </Link>
    );
  }
  return (
    <DropdownMenu onOpenChange={() => setFailed(false)}>
      <DropdownMenuTrigger className="site-account" aria-label={`Tài khoản ${account.displayName}`}>
        <CircleUserRoundIcon size={18} aria-hidden="true" />
        <span>{account.displayName}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem asChild>
          <Link href="/nhat-ky"><NotebookTextIcon /> Nhật ký</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/lop-hoc"><UsersRoundIcon /> Lớp học</Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={(e) => {
            // giữ menu mở để báo nếu không đăng xuất được
            e.preventDefault();
            leave().catch(() => setFailed(true));
          }}
        >
          <LogOutIcon /> Đăng xuất
        </DropdownMenuItem>
        {failed && <p role="alert" className="px-2 py-1 text-sm text-destructive">Chưa kết nối được nên chưa đăng xuất. Hãy thử lại.</p>}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
