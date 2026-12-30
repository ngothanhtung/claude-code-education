import { randomInt } from 'node:crypto';
import { ACCOUNT_LIMITS } from '@simbook/types';
import type { DataSource } from 'typeorm';
import { hashName } from './login-limiter.js';
import { hashPassword } from './password.js';

/** Không có các chữ dễ nhìn nhầm: 0 và o, 1, l và i */
const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789';

/**
 * Đặt mật khẩu tạm (FR-005): mật khẩu cũ hết hiệu lực, mọi phiên kết thúc, tạm khóa được gỡ, nhật ký giữ nguyên.
 * Trả về mật khẩu tạm, chỉ có một lần này; null khi không có tài khoản.
 */
export async function resetPassword(db: DataSource, name: string): Promise<string | null> {
  const username = name.trim().toLowerCase();
  const temp = Array.from({ length: 12 }, () => LETTERS[randomInt(LETTERS.length)]).join('');
  const hash = await hashPassword(temp);
  return db.transaction(async (tx) => {
    const [rows] = await tx.query(
      `UPDATE accounts SET password_hash = $2, temp_password_until = now() + $3 * interval '1 hour' WHERE username = $1 RETURNING id`,
      [username, hash, ACCOUNT_LIMITS.tempPasswordHours],
    );
    if (!rows[0]) return null;
    await tx.query('DELETE FROM sessions WHERE account_id = $1', [rows[0].id]);
    await tx.query('DELETE FROM login_attempts WHERE name_hash = $1', [hashName(username)]);
    return temp;
  });
}
