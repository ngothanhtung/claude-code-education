import { Check, Column, Entity, Index, PrimaryColumn } from 'typeorm';

/** Số lần đăng nhập sai liên tiếp của một tên, kể cả tên không tồn tại (CH-05) */
@Entity('login_attempts')
@Check('login_attempts_failures', `"failures" >= 1`)
export class LoginAttempt {
  /** SHA-256 của tên đã gõ: người dùng có thể gõ nhầm mật khẩu vào ô tên */
  @PrimaryColumn('text')
  nameHash: string;

  @Column('int')
  failures: number;

  @Column('timestamptz', { nullable: true })
  lockedUntil: Date | null;

  @Index()
  @Column('timestamptz', { default: () => 'now()' })
  lastAt: Date;
}
