'use client';

import { useCallback, useState } from 'react';

/** Trạng thái hiện hoặc ẩn đáp án: phần của Simulation mà vở bài giải cần */
export interface Reveal {
  revealed: boolean;
  /** true: đáp án đã hiện sẵn, không cần nút "Hiện đáp án" */
  done: boolean;
  enabled: boolean;
  toggleReveal: () => void;
  reset: () => void;
}

/** Dùng cho bài không có mô phỏng (Tiếng Anh): chỉ hiện hoặc ẩn đáp án, đổi `resetOn` thì ẩn lại */
export function useReveal(resetOn: unknown): Reveal {
  const [revealed, setRevealed] = useState(false);
  const [seen, setSeen] = useState(resetOn);
  if (!Object.is(seen, resetOn)) {
    setSeen(resetOn);
    setRevealed(false);
  }
  const toggleReveal = useCallback(() => setRevealed((r) => !r), []);
  const reset = useCallback(() => setRevealed(false), []);
  return { revealed, done: false, enabled: true, toggleReveal, reset };
}
