import type { LogEntry } from '@simbook/types';
import { ApiError } from './api';

/**
 * Hàng chờ nhật ký (FR-009): mục mới được giữ trên máy trước, gửi xong mới xóa. Mỗi mục một khóa riêng, nên hai tab
 * không ghi đè nhau. Gửi trùng không sao: API nhận một mã mục đúng một lần.
 */
export interface Store {
  keys(): string[];
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}
/** dang: đang gửi; xong: đã vào nhật ký; cho: giữ trên máy; de-mat: trình duyệt không cho giữ, mất khi đóng trang */
export type SaveState = 'dang' | 'xong' | 'cho' | 'de-mat';

const RETRY = 15_000;
const prefix = (account: string) => `simbook:${account}:cho-ghi:`;

export class LogOutbox {
  private account: string | null = null;
  /** mục không giữ được trên máy */
  private readonly loose = new Map<string, LogEntry>();
  /** mục máy chủ không nhận vì sai dạng: chỉ thử lại ở lần mở trang sau */
  private readonly refused = new Set<string>();
  private readonly states = new Map<string, { account: string; state: SaveState }>();
  private readonly listeners = new Set<() => void>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private sending = false;
  private revision = 0;

  constructor(
    private readonly store: Store,
    private readonly send: (id: string, entry: LogEntry) => Promise<void>,
    /** phiên đã hết hoặc đổi người: cần hỏi lại tài khoản */
    private readonly denied: () => void,
  ) {}

  /** Đặt người đang dùng và gửi các mục còn chờ của người đó; mục của người khác nằm yên */
  use(account: string | null): void {
    this.account = account;
    clearTimeout(this.timer);
    this.changed();
    this.retry();
  }

  /** Thêm mục của `entry.account`; trả về mã để theo dõi bằng `status` */
  add(entry: LogEntry, id = newId()): string {
    try {
      this.store.set(prefix(entry.account) + id, JSON.stringify(entry));
    } catch {
      this.loose.set(id, entry);
    }
    this.mark(entry.account, id, 'dang');
    this.retry();
    return id;
  }

  status = (id: string | undefined): SaveState | undefined => (id ? this.states.get(id)?.state : undefined);

  /** Số mục chưa vào nhật ký của người đang dùng */
  waiting = (): number => this.pending().length;

  /** Gửi ngay những gì còn chờ */
  readonly retry = (): void => {
    clearTimeout(this.timer);
    if (!this.sending) void this.flush();
  };

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  /** Đổi mỗi khi có thay đổi, cho useSyncExternalStore */
  readonly version = (): number => this.revision;

  // ---------- nội bộ ----------
  private async flush(): Promise<void> {
    this.sending = true;
    try {
      for (;;) {
        const next = this.pending().find(([id]) => !this.refused.has(id));
        if (!next) return this.settle();
        const [id, entry] = next;
        try {
          await this.send(id, entry);
        } catch (e) {
          const status = e instanceof ApiError ? e.status : 0;
          this.hold();
          if (status === 400) {
            this.refused.add(id);
            continue;
          }
          if (status === 0) this.timer = setTimeout(this.retry, RETRY);
          else if (this.account === entry.account) this.denied();
          else continue; // đổi người trong lúc gửi: làm tiếp với người mới
          return;
        }
        this.drop(entry.account, id);
        this.mark(entry.account, id, 'xong');
      }
    } finally {
      this.sending = false;
    }
  }

  /** Các mục của người đang dùng, cũ trước */
  private pending(): [string, LogEntry][] {
    const { account } = this;
    if (!account) return [];
    const out = [...this.loose].filter(([, e]) => e.account === account);
    try {
      const head = prefix(account);
      for (const key of this.store.keys()) {
        if (!key.startsWith(head)) continue;
        try {
          out.push([key.slice(head.length), JSON.parse(this.store.get(key) ?? '') as LogEntry]);
        } catch {
          // bản lưu hỏng: không đọc được thì không gửi được
        }
      }
    } catch {
      // trình duyệt chặn lưu trữ: chỉ còn các mục trong trang
    }
    return out.sort((a, b) => (a[1].doneAt < b[1].doneAt ? -1 : a[1].doneAt > b[1].doneAt ? 1 : 0));
  }

  /** Chưa gửi được: mọi mục đang gửi chuyển sang chờ */
  private hold(): void {
    for (const [id, s] of this.states) if (s.state === 'dang') s.state = this.loose.has(id) ? 'de-mat' : 'cho';
    this.changed();
  }
  /** Mục không còn trong hàng chờ mà tab này chưa gửi: tab khác đã gửi xong */
  private settle(): void {
    const left = new Set(this.pending().map(([id]) => id));
    for (const [id, s] of this.states) if (s.account === this.account && !left.has(id)) s.state = 'xong';
    this.changed();
  }
  private drop(account: string, id: string): void {
    this.loose.delete(id);
    try {
      this.store.remove(prefix(account) + id);
    } catch {
      // không xóa được thì lần sau gửi lại, API bỏ qua mục trùng
    }
  }
  private mark(account: string, id: string, state: SaveState): void {
    this.states.set(id, { account, state });
    this.changed();
  }
  private changed(): void {
    this.revision++;
    this.listeners.forEach((l) => l());
  }
}

/** Mã ngẫu nhiên dạng UUID; `crypto.randomUUID` không có khi mở trang bằng http qua mạng nội bộ */
export function newId(): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
}

export const browserStore: Store = {
  keys: () => Object.keys(localStorage),
  get: (k) => localStorage.getItem(k),
  set: (k, v) => localStorage.setItem(k, v),
  remove: (k) => localStorage.removeItem(k),
};
