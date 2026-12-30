import type { LogEntry } from '@simbook/types';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from './api';
import { LogOutbox, type Store } from './log-outbox';

const A = '01890a5d-ac96-774b-bcce-b302099a8057';
const B = '01890a5d-ac96-774b-bcce-b302099a8058';
const entry = (account: string, question = 1): LogEntry => ({
  account, kind: 'luyen-de', subject: 'toan-9', exam: 'hoc-ki-1', revision: 'x', question, result: 'dung',
  answers: [{ text: 'A. 1', ok: true }], doneAt: `2026-12-01T08:0${question}:00.000Z`,
});

/** localStorage giả; `blocked`: trình duyệt không cho lưu */
class FakeStore implements Store {
  data = new Map<string, string>();
  blocked = false;
  private guard() { if (this.blocked) throw new Error('chặn'); }
  keys() { this.guard(); return [...this.data.keys()]; }
  get(k: string) { this.guard(); return this.data.get(k) ?? null; }
  set(k: string, v: string) { this.guard(); this.data.set(k, v); }
  remove(k: string) { this.guard(); this.data.delete(k); }
}

/** Máy chủ giả: ghi theo mã mục như API thật */
class FakeServer {
  rows = new Map<string, LogEntry>();
  signedIn: string | null = A;
  down = false;
  /** ghi được nhưng trả lời bị mất */
  loseReply = false;
  calls = 0;
  send = async (id: string, e: LogEntry) => {
    this.calls++;
    if (this.down) throw new ApiError(0);
    if (!this.signedIn) throw new ApiError(401);
    if (this.signedIn !== e.account) throw new ApiError(409);
    if (e.kind === 'luyen-de' && e.question === 9) throw new ApiError(400);
    if (!this.rows.has(id)) this.rows.set(id, e);
    if (this.loseReply) throw new ApiError(0);
  };
}

describe('Hàng chờ nhật ký', () => {
  let store: FakeStore;
  let server: FakeServer;
  let denied: ReturnType<typeof vi.fn<() => void>>;
  const open = (account: string | null) => {
    const box = new LogOutbox(store, server.send, denied);
    box.use(account);
    return box;
  };
  const settle = () => vi.advanceTimersByTimeAsync(0);
  beforeEach(() => {
    vi.useFakeTimers();
    store = new FakeStore();
    server = new FakeServer();
    denied = vi.fn();
  });
  afterEach(() => vi.useRealTimers());

  it('US-009/AC-01: có kết nối thì lưu ngay, không giữ lại gì trên máy', async () => {
    const box = open(A);
    const id = box.add(entry(A));
    expect(box.status(id)).toBe('dang');
    await settle();
    expect(box.status(id)).toBe('xong');
    expect(server.rows.size).toBe(1);
    expect(store.data.size).toBe(0);
  });

  it('US-009/AC-02, US-006/AC-06: mất mạng thì giữ, có mạng lại thì lưu đủ 3 mục với giờ làm bài', async () => {
    server.down = true;
    const box = open(A);
    const ids = [1, 2, 3].map((q) => box.add(entry(A, q)));
    await settle();
    expect(ids.map((i) => box.status(i))).toEqual(['cho', 'cho', 'cho']);
    expect(box.waiting()).toBe(3);
    server.down = false;
    box.retry();
    await settle();
    expect(ids.map((i) => box.status(i))).toEqual(['xong', 'xong', 'xong']);
    expect([...server.rows.values()].map((e) => e.doneAt)).toEqual([1, 2, 3].map((q) => entry(A, q).doneAt));
    expect(box.waiting()).toBe(0);
  });

  it('SRS-25: tự thử lại sau 15 giây dù trình duyệt không báo có mạng', async () => {
    server.down = true;
    const box = open(A);
    const id = box.add(entry(A));
    await settle();
    server.down = false;
    await vi.advanceTimersByTimeAsync(14_000);
    expect(box.status(id)).toBe('cho');
    await vi.advanceTimersByTimeAsync(1_500);
    expect(box.status(id)).toBe('xong');
  });

  it('SRS-25: tải lại trang vẫn còn mục chờ và được gửi', async () => {
    server.down = true;
    open(A).add(entry(A));
    await settle();
    server.down = false;
    open(A);
    await settle();
    expect(server.rows.size).toBe(1);
    expect(store.data.size).toBe(0);
  });

  it('US-009/AC-03, AC-05: B đăng nhập thì không nhận mục của A; A đăng nhập lại thì đủ 3 mục', async () => {
    server.down = true;
    const box = open(A);
    [1, 2, 3].forEach((q) => box.add(entry(A, q)));
    await settle();
    box.use(null);
    server.down = false;
    server.signedIn = B;
    box.use(B);
    box.retry();
    await settle();
    expect(server.rows.size).toBe(0);
    expect(box.waiting()).toBe(0);
    server.signedIn = A;
    box.use(A);
    await settle();
    expect(server.rows.size).toBe(3);
  });

  it('US-009/AC-06: đã ghi nhưng mất trả lời thì gửi lại không tạo mục thứ hai', async () => {
    server.loseReply = true;
    const box = open(A);
    const id = box.add(entry(A));
    await settle();
    expect(box.status(id)).toBe('cho');
    server.loseReply = false;
    box.retry();
    await settle();
    expect(box.status(id)).toBe('xong');
    expect(server.rows.size).toBe(1);
  });

  it('US-009/AC-04, SRS-27: trình duyệt không cho giữ dữ liệu thì báo có thể mất, có mạng lại vẫn lưu', async () => {
    store.blocked = true;
    server.down = true;
    const box = open(A);
    const id = box.add(entry(A));
    await settle();
    expect(box.status(id)).toBe('de-mat');
    server.down = false;
    box.retry();
    await settle();
    expect(box.status(id)).toBe('xong');
  });

  it('BR-009.1: hết phiên thì dừng gửi, giữ mục và báo để hỏi lại tài khoản', async () => {
    server.signedIn = null;
    const box = open(A);
    box.add(entry(A, 1));
    box.add(entry(A, 2));
    await settle();
    expect(denied).toHaveBeenCalledTimes(1);
    expect(store.data.size).toBe(2);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(server.calls).toBe(1);
  });

  it('SRS-26: mục sai dạng không chặn mục khác và không bị gửi lại liên tục', async () => {
    const box = open(A);
    const bad = box.add(entry(A, 9));
    const good = box.add(entry(A, 2));
    await settle();
    expect([box.status(bad), box.status(good)]).toEqual(['cho', 'xong']);
    const { calls } = server;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(server.calls).toBe(calls);
    expect(store.data.size).toBe(1);
  });

  it('SRS-25: tab khác đã gửi hộ thì tab này cũng báo đã lưu', async () => {
    server.down = true;
    const one = open(A);
    const id = one.add(entry(A));
    await settle();
    server.down = false;
    open(A);
    await settle();
    one.retry();
    await settle();
    expect(one.status(id)).toBe('xong');
    expect(server.calls).toBe(2);
  });

  it('US-007: lượt thi có mã từ lúc bắt đầu, thêm lại cùng mã vẫn là một mục', async () => {
    const box = open(A);
    const id = '01890a5d-ac96-774b-bcce-b302099a8099';
    expect(box.add(entry(A), id)).toBe(id);
    box.add(entry(A), id);
    await settle();
    expect(server.rows.size).toBe(1);
    expect(box.status(id)).toBe('xong');
    expect(box.waiting()).toBe(0);
  });

  it('bản lưu hỏng thì bỏ qua, không làm hỏng trang', async () => {
    store.data.set(`simbook:${A}:cho-ghi:hong`, '{');
    const box = open(A);
    const id = box.add(entry(A));
    await settle();
    expect(box.status(id)).toBe('xong');
  });
});
