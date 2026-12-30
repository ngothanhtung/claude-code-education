/** Giới hạn đã chốt ở CH-02, CH-06; web và API cùng dùng. Để riêng để trang web không phải tải cả Zod. */
export const ACCOUNT_LIMITS = {
  passwordMin: 8,
  passwordMax: 128,
  /** phiên hết hạn sau số ngày không hoạt động */
  idleDays: 30,
  /** sai liên tiếp đủ số lần này thì tạm khóa */
  maxFailures: 5,
  lockMinutes: 15,
  tempPasswordHours: 24,
} as const;
