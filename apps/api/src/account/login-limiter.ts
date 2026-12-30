import { createHash } from 'node:crypto';
import { ACCOUNT_LIMITS } from '@simbook/types';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LoginAttempt } from './login-attempt.entity.js';

export const hashName = (username: string) => createHash('sha256').update(username).digest('hex');

export class LockedException extends HttpException {
  constructor(readonly retryAfter: number) {
    super('Đăng nhập sai quá nhiều lần, hãy thử lại sau', HttpStatus.TOO_MANY_REQUESTS);
  }
}

/** Tạm khóa khi nhập sai liên tiếp (BR-002.2) */
@Injectable()
export class LoginLimiter {
  constructor(@InjectRepository(LoginAttempt) private readonly rows: Repository<LoginAttempt>) {}

  /**
   * Đếm lượt thử này là sai trước khi kiểm tra mật khẩu, trong một câu lệnh, nên nhiều lượt cùng lúc vẫn bị chặn đúng số.
   * Đang khóa thì báo lỗi ngay. Trả về số giây khóa nếu lượt này sai (lượt cuối được phép), hoặc null.
   */
  async take(username: string): Promise<number | null> {
    const max = ACCOUNT_LIMITS.maxFailures;
    const [row] = await this.rows.query<{ failures: number; seconds: number | null }[]>(
      `INSERT INTO login_attempts AS a (name_hash, failures) VALUES ($1, 1)
       ON CONFLICT (name_hash) DO UPDATE SET
         failures = CASE WHEN a.locked_until <= now() THEN 1 ELSE LEAST(a.failures + 1, $2 + 1) END,
         locked_until = CASE
           WHEN a.locked_until <= now() THEN NULL
           WHEN a.failures + 1 = $2 THEN now() + $3 * interval '1 minute'
           ELSE a.locked_until END,
         last_at = now()
       RETURNING failures, ceil(extract(epoch FROM locked_until - now()))::int AS seconds`,
      [hashName(username), max, ACCOUNT_LIMITS.lockMinutes],
    );
    if (row.failures > max) throw new LockedException(Math.max(1, row.seconds ?? 1));
    return row.seconds;
  }

  /** Đăng nhập đúng: bỏ số đếm, và dọn các số đếm cũ */
  async clear(username: string): Promise<void> {
    await this.rows.query(`DELETE FROM login_attempts WHERE name_hash = $1 OR last_at < now() - $2 * interval '1 day'`, [hashName(username), ACCOUNT_LIMITS.idleDays]);
  }
}
