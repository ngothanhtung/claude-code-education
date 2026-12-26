import { z } from 'zod';

/** Bài đang làm ở phòng thí nghiệm ảo: hợp đồng dữ liệu chung của web và API */

/** Slug thí nghiệm, trùng `id` trong JSON thí nghiệm của web */
export const experimentIdSchema = z.string().max(64).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

/** Các bước của quy trình */
export const labStepsSchema = z.object({
  /** Mỗi bước đã đạt: số lần kiểm tra và đáp số đã nhập (rỗng nếu bước không hỏi) */
  done: z.array(z.object({ attempts: z.int().min(1), answer: z.string().max(100) })).max(100),
  /** Số lần chưa đạt ở bước đang làm */
  attempts: z.int().min(0),
});
export type LabSteps = z.infer<typeof labStepsSchema>;

/** PUT /api/v1/labs/:experiment/progress */
export const labProgressSchema = z
  .object({
    /** Dấu vân tay của JSON thí nghiệm; đề thay đổi thì bài cũ hết hiệu lực */
    version: z.string().min(1).max(32),
    /** Trạng thái bàn thí nghiệm. Chỉ web hiểu cấu trúc này, API lưu nguyên. */
    bench: z.record(z.string(), z.json()).nullable(),
    steps: labStepsSchema.nullable(),
  })
  .refine((p) => !JSON.stringify(p).includes('\\u0000'), 'Không được chứa ký tự NUL');
export type LabProgress = z.infer<typeof labProgressSchema>;

/** GET /api/v1/labs/:experiment/progress; null khi trình duyệt này chưa lưu bài nào */
export type LabProgressDto = { progress: LabProgress | null };
