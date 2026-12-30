'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode,
} from 'react';
import type { AccountDto, SessionDto } from '@simbook/types';
import { ACCOUNT_LIMITS } from '@simbook/types';
import { api, ApiError, NO_API } from '@/lib/api';
import { browserStore, LogOutbox } from '@/lib/log-outbox';

/**
 * Tài khoản đăng nhập gần nhất trên máy và lúc máy chủ xác nhận: khi API tắt vẫn mở đúng bài của người đó, và báo cho
 * các tab khác khi đổi người.
 */
const KEY = 'simbook:tai-khoan';
/** Đã bấm Đăng xuất nhưng chưa báo được cho máy chủ: cookie còn, nên phải hủy phiên trước khi hỏi lại tài khoản */
const LEAVING = 'simbook:cho-dang-xuat';
const RETRY = 15_000;

interface AccountState {
  /** undefined: đang hỏi API; null: khách */
  account: AccountDto | null | undefined;
  enter: (path: '/account/login' | '/account/register', body: unknown) => Promise<AccountDto>;
  /** Rời trang sang Google; đăng nhập xong thì mở trang `ve` */
  enterGoogle: (ve: string) => Promise<void>;
  /** Thay mật khẩu tạm */
  replacePassword: (password: string) => Promise<AccountDto>;
  /** Chỉ báo lỗi khi vừa mất kết nối vừa không ghi nhớ được trên máy */
  leave: () => Promise<void>;
  refresh: () => Promise<void>;
  outbox: LogOutbox;
}
const Context = createContext<AccountState | null>(null);

function remembered(): AccountDto | null {
  try {
    const a = JSON.parse(localStorage.getItem(KEY) ?? 'null') as (AccountDto & { at?: number }) | null;
    if (typeof a?.id !== 'string' || typeof a.displayName !== 'string') return null;
    if (Date.now() - (a.at ?? 0) > ACCOUNT_LIMITS.idleDays * 86_400_000) return null;
    return { id: a.id, displayName: a.displayName, ...(a.mustChangePassword ? { mustChangePassword: true } : {}) };
  } catch {
    return null;
  }
}

const isLeaving = () => {
  try {
    return localStorage.getItem(LEAVING) !== null;
  } catch {
    return false;
  }
};

/** Hủy phiên còn treo ở máy chủ, nếu có; mỗi lúc một yêu cầu */
let finishing: Promise<void> | null = null;
function finishLeaving(): Promise<void> {
  if (!isLeaving()) return Promise.resolve();
  finishing ??= api('/account/logout', 'POST', {}).then(() => localStorage.removeItem(LEAVING)).finally(() => {
    finishing = null;
  });
  return finishing;
}

const same = (a: AccountDto, b: AccountDto) =>
  a.id === b.id && a.displayName === b.displayName && a.mustChangePassword === b.mustChangePassword;

export function AccountProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<AccountDto | null | undefined>(NO_API ? null : undefined);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const refreshRef = useRef<() => Promise<void>>(async () => {});
  const [outbox] = useState(() => new LogOutbox(browserStore, (id, entry) => api(`/log/${id}`, 'PUT', entry), () => void refreshRef.current()));

  const become = useCallback((next: AccountDto | null) => {
    setAccount((old) => (old && next && same(old, next) ? old : next));
    try {
      if (next) localStorage.setItem(KEY, JSON.stringify({ ...next, at: Date.now() }));
      else localStorage.removeItem(KEY);
    } catch {
      // trình duyệt chặn lưu trữ: chỉ mất phần ghi nhớ khi API tắt
    }
  }, []);

  const refresh = useCallback(async () => {
    if (NO_API) return;
    clearTimeout(timer.current);
    try {
      if (isLeaving()) {
        become(null);
        await finishLeaving();
      }
      const next = (await api<SessionDto>('/account')).account;
      // bấm Đăng xuất trong lúc đang hỏi thì bỏ câu trả lời cũ
      if (!isLeaving()) become(next);
    } catch {
      setAccount((old) => (old === undefined ? remembered() : old));
      timer.current = setTimeout(() => void refreshRef.current(), RETRY);
    }
  }, [become]);
  refreshRef.current = refresh;

  useEffect(() => {
    void refresh();
    const onStorage = (e: StorageEvent) => {
      // tab khác đăng nhập hay đăng xuất; bỏ qua khi chỉ đổi mốc thời gian
      if (e.key !== KEY) return;
      const id = (v: string | null) => (v ? (JSON.parse(v) as AccountDto).id : null);
      if (id(e.oldValue) !== id(e.newValue)) void refresh();
    };
    const onOnline = () => {
      void refresh();
      outbox.retry();
    };
    addEventListener('storage', onStorage);
    addEventListener('online', onOnline);
    return () => {
      clearTimeout(timer.current);
      removeEventListener('storage', onStorage);
      removeEventListener('online', onOnline);
    };
  }, [refresh, outbox]);

  // đang dùng mật khẩu tạm thì máy chủ chưa nhận nhật ký
  const sender = account && !account.mustChangePassword ? account.id : null;
  useEffect(() => outbox.use(sender), [outbox, sender]);

  const value = useMemo<AccountState>(() => {
    const signedIn = async (path: string, body: unknown) => {
      const next = (await api<SessionDto>(path, 'POST', body)).account!;
      become(next);
      return next;
    };
    return {
      account,
      refresh,
      outbox,
      enter: async (path, body) => {
        await finishLeaving();
        return signedIn(path, body);
      },
      enterGoogle: async (ve) => {
        // lần đăng xuất còn treo mà để lại thì sẽ hủy luôn phiên mới khi trang mở lại
        await finishLeaving();
        // chắc chắn API đang chạy, để không rời trang rồi gặp trang lỗi
        await api('/account/options');
        location.assign(`/api/v1/account/google?ve=${encodeURIComponent(ve)}`);
      },
      replacePassword: (password) => signedIn('/account/password', { password }),
      leave: async () => {
        try {
          await api('/account/logout', 'POST', {});
        } catch (e) {
          if (!(e instanceof ApiError) || e.status !== 0) throw e;
          localStorage.setItem(LEAVING, '1');
          timer.current = setTimeout(() => void refreshRef.current(), RETRY);
        }
        become(null);
      },
    };
  }, [account, become, outbox, refresh]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAccount(): AccountState {
  const v = useContext(Context);
  if (!v) throw new Error('useAccount phải nằm trong AccountProvider');
  return v;
}

/** Hàng chờ nhật ký; component vẽ lại mỗi khi trạng thái lưu đổi */
export function useOutbox(): LogOutbox {
  const { outbox } = useAccount();
  useSyncExternalStore(outbox.subscribe, outbox.version, outbox.version);
  return outbox;
}

/** Đang dùng mật khẩu tạm thì trang nào cũng dẫn tới chỗ đặt mật khẩu mới (US-005/AC-02) */
export function PasswordGate() {
  const { account } = useAccount();
  const path = usePathname() ?? '/';
  const router = useRouter();
  const must = account?.mustChangePassword && path !== '/doi-mat-khau';
  useEffect(() => {
    if (!must) return;
    // từ trang đăng nhập thì giữ nơi học sinh định tới
    const ve = path.startsWith('/dang-') ? new URLSearchParams(location.search).get('ve') ?? '/' : path + location.search;
    router.replace(`/doi-mat-khau?ve=${encodeURIComponent(ve)}`);
  }, [must, path, router]);
  return null;
}

/** Trang đăng nhập, xong thì trở lại `path` */
export const signInHref = (path: string, page: '/dang-nhap' | '/dang-ky' = '/dang-nhap') =>
  path === '/' ? page : `${page}?ve=${encodeURIComponent(path)}`;
