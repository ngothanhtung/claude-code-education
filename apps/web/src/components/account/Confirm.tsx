'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ApiError } from '@/lib/api';

/** Bước xác nhận ngay tại chỗ. Lỗi thì giữ nguyên và bấm lại được; `failed`: lời báo khi chưa làm được */
export default function Confirm({ children, action, failed, onConfirm, onCancel }: {
  children: ReactNode; action: string; failed: string; onConfirm: () => Promise<void>; onCancel: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => box.current?.focus(), []);

  async function run() {
    setBusy(true);
    setError('');
    try {
      await onConfirm();
    } catch (e) {
      setError(e instanceof ApiError && e.status !== 0 ? `${failed} Hãy tải lại trang rồi thử lại.` : `Chưa kết nối được. ${failed} Hãy thử lại.`);
      setBusy(false);
    }
  }

  return (
    <div className="class-confirm" role="group" aria-label={action} tabIndex={-1} ref={box}>
      {children}
      {error && <p className="class-error" role="alert">{error}</p>}
      <p className="class-buttons">
        <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void run()}>{action}</button>
        <button type="button" className="btn btn-secondary" disabled={busy} onClick={onCancel}>Hủy</button>
      </p>
    </div>
  );
}
