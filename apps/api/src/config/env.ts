import { z } from 'zod';

export const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/, error: 'phải có dạng postgres://user:pass@host:port/db' }),
});
export type Env = z.infer<typeof envSchema>;

/** Thiếu hoặc sai biến môi trường thì dừng ngay khi khởi động */
export function validateEnv(raw: Record<string, unknown>): Env {
  const r = envSchema.safeParse(raw);
  if (r.success) return r.data;
  const detail = r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
  throw new Error(`Cấu hình môi trường không hợp lệ (xem apps/api/.env.example): ${detail}`);
}
