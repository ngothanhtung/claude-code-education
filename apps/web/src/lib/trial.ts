import type { Answer } from './quiz';

/** Một lượt thi thử (FR-007). Thuần, không phụ thuộc React; thời điểm tính bằng ms. */
export interface Trial {
  answers: Record<number, Answer>;
  /** mã mục nhật ký, cấp lúc bắt đầu: tải lại trang hay mở hai tab thì cả lượt vẫn là một mục */
  id?: string;
  start?: number;
  /** mốc hết giờ; null: chưa bắt đầu */
  end: number | null;
  /** đã nộp bài */
  done: boolean;
  /** lúc nộp, không muộn hơn mốc hết giờ */
  doneAt?: number;
  /** đã đưa vào hàng chờ nhật ký */
  logged?: boolean;
}
export const TRIAL: Trial = { answers: {}, end: null, done: false };

export const startTrial = (id: string, minutes: number, now: number): Trial =>
  ({ answers: {}, id, start: now, end: now + minutes * 60_000, done: false });

export function submitTrial(t: Trial, now: number): Trial {
  if (t.end === null || t.done) return t;
  return { ...t, done: true, doneAt: Math.max(t.start ?? 0, Math.min(now, t.end)) };
}

/** Hết giờ thì tự nộp, kể cả khi trang được mở lại sau đó (BR-007.3) */
export const expireTrial = (t: Trial, now: number): Trial => (t.end !== null && now >= t.end ? submitTrial(t, now) : t);
