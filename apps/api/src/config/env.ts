import { z } from 'zod';

/** Dòng để trống trong .env coi như không có */
const optional = z.string().trim().transform((s) => s || undefined).optional();

export const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/, error: 'phải có dạng postgres://user:pass@host:port/db' }),
  /** Địa chỉ trang web mà người dùng mở; Google trả người dùng về đây */
  WEB_ORIGIN: z.url({ protocol: /^https?$/, error: 'phải có dạng https://ten-mien' }).default('http://localhost:3000').transform((s) => new URL(s).origin),
  /** Để trống cả hai thì không có đăng nhập bằng Google */
  GOOGLE_CLIENT_ID: optional,
  GOOGLE_CLIENT_SECRET: optional,
}).superRefine((env, ctx) => {
  if (!env.GOOGLE_CLIENT_ID === !env.GOOGLE_CLIENT_SECRET) return;
  ctx.addIssue({ code: 'custom', path: [env.GOOGLE_CLIENT_ID ? 'GOOGLE_CLIENT_SECRET' : 'GOOGLE_CLIENT_ID'], message: 'phải có cùng với khóa Google còn lại' });
});
export type Env = z.infer<typeof envSchema>;

/** Thiếu hoặc sai biến môi trường thì dừng ngay khi khởi động */
export function validateEnv(raw: Record<string, unknown>): Env {
  const r = envSchema.safeParse(raw);
  if (r.success) return r.data;
  const detail = r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
  throw new Error(`Cấu hình môi trường không hợp lệ (xem apps/api/.env.example): ${detail}`);
}
