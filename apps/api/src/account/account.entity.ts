import { Check, Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

/**
 * Tài khoản học sinh, đăng nhập bằng đúng một cách (BR-003.2): tên và mật khẩu, hoặc Google.
 * Chỉ giữ thông tin ở BR-001.4 (họ tên, tên đăng nhập, mật khẩu dạng băm) và mã người dùng Google.
 */
@Entity('accounts')
@Check('accounts_username_format', `"username" ~ '^[a-z0-9._-]{3,30}$'`)
@Check('accounts_display_name_length', `char_length(btrim("display_name")) BETWEEN 1 AND 80`)
@Check('accounts_sign_in', `CASE WHEN "google_id" IS NULL
  THEN num_nulls("username", "password_hash") = 0
  ELSE num_nonnulls("username", "password_hash", "temp_password_until") = 0 END`)
export class Account {
  @PrimaryColumn('uuid', { default: () => 'uuidv7()' })
  id: string;

  /** Luôn là chữ thường, nên khóa duy nhất chặn được cả tên chỉ khác hoa thường */
  @Column('text', { unique: true, nullable: true })
  username: string | null;

  /** Mã người dùng ở Google (`sub`), không đổi khi họ đổi email */
  @Column('text', { unique: true, nullable: true, select: false })
  googleId: string | null;

  @Column('text')
  displayName: string;

  /** Xem password.ts; `select: false` để không lọt vào trả lời của API */
  @Column('text', { select: false, nullable: true })
  passwordHash: string | null;

  /** Có giá trị khi mật khẩu đang là mật khẩu tạm: sau lúc này không đăng nhập bằng nó được nữa (CH-06) */
  @Column('timestamptz', { nullable: true })
  tempPasswordUntil: Date | null;

  /** Có giá trị khi được cấp quyền giáo viên; chỉ đổi bằng lệnh của người vận hành (GĐ-01) */
  @Column('timestamptz', { nullable: true, select: false })
  teacherSince: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
