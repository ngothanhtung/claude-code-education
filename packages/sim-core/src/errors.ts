import type { ValidationIssue } from './model.js';

/** Cấu hình hoặc thông số không hợp lệ; `issues` chỉ rõ từng chỗ sai */
export class ValidationError extends Error {
  override name = 'ValidationError';
  constructor(subject: string, readonly issues: readonly ValidationIssue[]) {
    super(`${subject} không hợp lệ: ${issues.map((i) => `${i.path}: ${i.message}`).join('; ')}`);
  }
}

/** Gọi thao tác không được phép ở trạng thái hiện tại (ví dụ resume khi chưa chạy) */
export class LifecycleError extends Error {
  override name = 'LifecycleError';
}

/** Mô hình cho ra giá trị không hữu hạn: bước thời gian quá lớn hoặc mô hình sai */
export class DivergenceError extends Error {
  override name = 'DivergenceError';
}
