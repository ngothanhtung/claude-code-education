import { z } from 'zod';
import { ACCOUNT_LIMITS } from './limits.js';

/** Tài khoản học sinh: hợp đồng dữ liệu chung của web và API (docs/tinh-nang/nhat-ky/05-srs.md) */

/** Bàn phím tiếng Việt có thể gõ cùng một chữ theo hai cách mã hóa */
const password = z.string().max(ACCOUNT_LIMITS.passwordMax).transform((s) => s.normalize('NFC'));

/** Tên đăng nhập không phân biệt hoa thường: luôn đổi về chữ thường */
export const usernameSchema = z.string().trim().toLowerCase().regex(/^[a-z0-9._-]{3,30}$/, 'Tên đăng nhập dài 3 đến 30 ký tự, chỉ gồm chữ không dấu, số, dấu chấm, gạch dưới, gạch ngang');

const newPassword = password.refine((s) => s.length >= ACCOUNT_LIMITS.passwordMin, `Mật khẩu phải có ít nhất ${ACCOUNT_LIMITS.passwordMin} ký tự`);

/** POST /api/v1/account/register */
export const registerSchema = z.object({
  displayName: z.string().trim().min(1, 'Hãy nhập họ tên').max(80, 'Họ tên dài tối đa 80 ký tự')
    .refine((s) => !s.includes('\0'), 'Họ tên có ký tự không dùng được'),
  username: usernameSchema,
  password: newPassword,
});
export type RegisterInput = z.input<typeof registerSchema>;
export type Register = z.output<typeof registerSchema>;

/** POST /api/v1/account/login; tên hay mật khẩu sai dạng cũng chỉ báo "sai thông tin" */
export const loginSchema = z.object({ username: z.string().max(200).trim().toLowerCase(), password });
export type Login = z.output<typeof loginSchema>;

/** POST /api/v1/account/password: đặt mật khẩu mới khi đang dùng mật khẩu tạm */
export const newPasswordSchema = z.object({ password: newPassword });
export type NewPassword = z.output<typeof newPasswordSchema>;

/** `id` để tách bài làm lưu trên máy theo tài khoản; biết `id` không đăng nhập được */
export type AccountDto = {
  id: string;
  displayName: string;
  /** đang dùng mật khẩu tạm: phải đặt mật khẩu mới trước khi dùng tiếp */
  mustChangePassword?: true;
};
/** GET /api/v1/account, và trả lời của register, login */
export type SessionDto = { account: AccountDto | null };
/** GET /api/v1/account/options: các cách đăng nhập ngoài tên và mật khẩu */
export type SignInOptionsDto = { google: boolean };
