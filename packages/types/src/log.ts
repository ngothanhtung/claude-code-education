import { z } from 'zod';

/** Nhật ký làm đề ôn tập: hợp đồng dữ liệu chung của web và API (docs/tinh-nang/nhat-ky/05-srs.md) */

const slug = z.string().max(64).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const text = z.string().max(500).refine((s) => !s.includes('\0'), 'Không được chứa ký tự NUL');

export const LOG_RESULTS = ['dung', 'mot-phan', 'sai'] as const;
export type LogResult = (typeof LOG_RESULTS)[number];

export const logIdSchema = z.uuid();

const base = z.object({
  /** tài khoản đã làm bài; khác tài khoản đang đăng nhập thì API từ chối */
  account: z.uuid(),
  subject: slug,
  exam: slug,
  /** mã nội dung đề lúc làm */
  revision: z.string().min(1).max(32),
  /** lúc kiểm tra câu, hoặc lúc nộp bài thi */
  doneAt: z.iso.datetime(),
});
/** từng ý của câu: chữ như học sinh thấy (có thể có $công thức$) và đúng hay sai */
const answers = z.array(z.object({ text, ok: z.boolean() })).max(20);

/** Luyện đề: một câu vừa kiểm tra */
const checkEntrySchema = base.extend({
  kind: z.literal('luyen-de'),
  /** số câu, từ 1 */
  question: z.int().min(1).max(500),
  result: z.enum(LOG_RESULTS),
  answers: answers.min(1),
});
export type CheckEntry = z.infer<typeof checkEntrySchema>;

const trialQuestionSchema = z.object({ result: z.enum([...LOG_RESULTS, 'chua-tra-loi']), answers })
  .refine((q) => (q.result === 'chua-tra-loi') === (q.answers.length === 0), 'Chỉ câu bỏ trống mới không có câu trả lời');
/** Kết quả một câu trong lượt thi; câu bỏ trống có `answers` rỗng */
export type TrialQuestion = z.infer<typeof trialQuestionSchema>;

/** Thi thử: cả lượt đã nộp */
const trialEntrySchema = base.extend({
  kind: z.literal('thi-thu'),
  startedAt: z.iso.datetime(),
  /** điểm các câu máy chấm, tối đa 2 chữ số thập phân */
  score: z.number().min(0),
  maxScore: z.number().positive().max(100),
  /** số bài tự luận của đề, không được chấm */
  essays: z.int().min(0).max(50),
  /** theo thứ tự câu trong đề */
  questions: z.array(trialQuestionSchema).min(1).max(200),
})
  .refine((e) => e.score <= e.maxScore, 'Điểm vượt điểm tối đa')
  .refine((e) => Date.parse(e.startedAt) <= Date.parse(e.doneAt), 'Lúc bắt đầu muộn hơn lúc nộp');
export type TrialEntry = z.infer<typeof trialEntrySchema>;

/** PUT /api/v1/log/:id; `:id` do trình duyệt tạo để gửi lại không ghi hai lần */
export const logEntrySchema = z.discriminatedUnion('kind', [checkEntrySchema, trialEntrySchema]);
export type LogEntry = z.infer<typeof logEntrySchema>;

/** GET /api/v1/log/:id */
export type LogDetailDto = { id: string } & (Omit<CheckEntry, 'account'> | Omit<TrialEntry, 'account'>);
/** Một dòng trong danh sách: không kèm câu trả lời */
export type LogItemDto = { id: string } & (Omit<CheckEntry, 'account' | 'answers'> | Omit<TrialEntry, 'account' | 'questions'>);
/** GET /api/v1/log?before=:id; `next`: truyền vào `before` để lấy tiếp, null khi hết */
export type LogPageDto = { entries: LogItemDto[]; next: string | null };
export const logQuerySchema = z.object({ before: logIdSchema.optional() });
