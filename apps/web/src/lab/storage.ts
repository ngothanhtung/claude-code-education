import type { LabProgress, LabProgressDto } from '@simbook/types';

/**
 * Lưu bài đang làm. Mỗi thay đổi ghi ngay vào trình duyệt, rồi gửi lên cơ sở dữ liệu khi tay nghỉ một chút. Mất mạng
 * hoặc API tắt thì vẫn làm thí nghiệm bình thường, bài được gửi sau.
 */
export type SyncState = 'idle' | 'saved' | 'offline' | 'local';

/** Bản web tĩnh không có API (`pnpm build:static`): bài chỉ lưu trong trình duyệt, không gửi đi đâu */
const NO_API = process.env.NEXT_PUBLIC_NO_API === '1';

/** Chờ sau thay đổi cuối cùng, và chờ trước khi thử lại, mili giây */
const QUIET = 1500;
const RETRY = 15_000;

/** Dấu vân tay của một giá trị JSON */
const fingerprint = (value: unknown) => {
  let h = 5381;
  for (const c of JSON.stringify(value)) h = (h * 33 + c.codePointAt(0)!) >>> 0;
  return h.toString(36);
};

export class LabStore {
  private readonly version: string;
  private readonly url: string;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private sending = false;
  private current: SyncState = NO_API ? 'local' : 'idle';
  private readonly listeners = new Set<() => void>();

  constructor(private readonly definition: { id: string }) {
    // Sửa đề hay số liệu thì bài lưu cũ tự hết hiệu lực
    this.version = fingerprint(definition);
    this.url = `/api/v1/labs/${definition.id}/progress`;
  }

  load<T>(part: 'bench' | 'steps'): T | null {
    try {
      const saved = JSON.parse(this.read(part) ?? 'null') as { version: string; value: T } | null;
      return saved?.version === this.version ? saved.value : null;
    } catch {
      return null;
    }
  }

  save(part: 'bench' | 'steps', value: unknown): void {
    this.write(part, JSON.stringify({ version: this.version, value }));
    this.schedule(QUIET);
  }

  /** Mở trang: gửi phần chưa gửi. Trình duyệt chưa có bài thì lấy từ máy chủ; trả về true nếu có bài vừa lấy về. */
  async open(): Promise<boolean> {
    if (NO_API) return false;
    if (this.payload()) {
      void this.send();
      return false;
    }
    try {
      const res = await fetch(this.url);
      if (!res.ok) throw new Error(String(res.status));
      const { progress } = (await res.json()) as LabProgressDto;
      // Trong lúc chờ mà học sinh đã làm thì giữ bài đang làm
      if (progress?.version !== this.version || this.payload()) return false;
      if (progress.bench) this.write('bench', JSON.stringify({ version: this.version, value: progress.bench }));
      if (progress.steps) this.write('steps', JSON.stringify({ version: this.version, value: progress.steps }));
      this.write('sent', fingerprint(progress));
      this.become('saved');
      return true;
    } catch {
      this.become('offline');
      return false;
    }
  }

  /** Gửi ngay phần chưa gửi. `leaving`: trang sắp đóng, yêu cầu vẫn được gửi nốt. */
  readonly send = async (leaving = false): Promise<void> => {
    if (NO_API) return;
    clearTimeout(this.timer);
    this.timer = undefined;
    const body = this.payload();
    if (!body) return;
    const mark = fingerprint(body);
    if (this.read('sent') === mark) return this.become('saved');
    if (this.sending && !leaving) return this.schedule(QUIET);
    this.sending = true;
    try {
      const res = await fetch(this.url, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: leaving,
      });
      if (res.ok) {
        this.write('sent', mark);
        this.become('saved');
      } else {
        this.become('offline');
        // 4xx là bài bị từ chối: gửi lại y nguyên cũng vô ích, chờ thay đổi tiếp theo
        if (res.status >= 500) this.schedule(RETRY);
      }
    } catch {
      this.become('offline');
      this.schedule(RETRY);
    } finally {
      this.sending = false;
    }
  };

  /** Theo dõi trạng thái; bỏ theo dõi thì ngừng hẹn giờ và gửi nốt */
  readonly subscribe = (listener: () => void): (() => void) => {
    const leave = () => void this.send(true);
    const back = () => void this.send();
    this.listeners.add(listener);
    addEventListener('pagehide', leave);
    addEventListener('online', back);
    return () => {
      this.listeners.delete(listener);
      removeEventListener('pagehide', leave);
      removeEventListener('online', back);
      if (this.timer) leave();
    };
  };
  readonly state = (): SyncState => this.current;

  // ---------- nội bộ ----------
  private payload(): LabProgress | null {
    const bench = this.load<LabProgress['bench']>('bench');
    const steps = this.load<LabProgress['steps']>('steps');
    return bench || steps ? { version: this.version, bench, steps } : null;
  }
  private schedule(delay: number): void {
    clearTimeout(this.timer);
    if (this.listeners.size > 0) this.timer = setTimeout(() => { this.timer = undefined; void this.send(); }, delay);
  }
  private become(state: SyncState): void {
    this.current = state;
    this.listeners.forEach((l) => l());
  }
  private key(part: string): string {
    return `simbook:lab:${this.definition.id}:${part}`;
  }
  private read(part: string): string | null {
    try {
      return localStorage.getItem(this.key(part));
    } catch {
      return null; // trình duyệt chặn lưu trữ
    }
  }
  private write(part: string, text: string): void {
    try {
      localStorage.setItem(this.key(part), text);
    } catch {
      // không lưu được thì vẫn làm thí nghiệm bình thường
    }
  }
}
