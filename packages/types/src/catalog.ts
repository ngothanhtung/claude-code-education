import { z } from 'zod';

/** Danh mục lớp → môn → chủ đề → bài học: hợp đồng dữ liệu chung của web và API */

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

export const ruleSchema = z.object({
  term: z.string().min(1),
  /** Có thể chứa LaTeX trong $…$ */
  text: z.string().min(1),
});
export type Rule = z.infer<typeof ruleSchema>;

/** Bộ số liệu của một bài tập; mỗi bài học có cấu trúc riêng (type Params trong Lesson.tsx) */
export const exerciseParamsSchema = z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.array(z.number())]));
export type ExerciseParams = z.infer<typeof exerciseParamsSchema>;

/** File catalog.json do scripts/export-catalog.ts xuất từ web, seed của API đọc vào */
export const catalogFileSchema = z.object({
  grades: z.array(z.object({ id, no: z.string(), title: z.string(), level: z.string() })).min(1),
  subjects: z
    .array(
      z.object({
        id, slug: id, grade: id, title: z.string(), note: z.string(), calculator: z.boolean(), periodicTable: z.boolean(),
      }),
    )
    .min(1),
  topics: z.array(z.object({ id, subject: id, title: z.string(), intro: z.string() })).min(1),
  lessons: z
    .array(
      z.object({
        slug: id, topic: id, nav: z.string(), title: z.string(), summary: z.string(), rule: ruleSchema,
        exercises: z.array(exerciseParamsSchema),
      }),
    )
    .min(1),
});
export type CatalogFile = z.infer<typeof catalogFileSchema>;

// ---- Dữ liệu API trả về ----

export type LessonDto = { slug: string; nav: string; title: string; summary: string; rule: Rule };
export type TopicDto = { id: string; title: string; intro: string; lessons: LessonDto[] };
export type SubjectDto = {
  id: string;
  /** Đoạn URL, chỉ duy nhất trong một lớp */
  slug: string;
  title: string;
  note: string;
  calculator: boolean;
  periodicTable: boolean;
};
/** GET /api/v1/grades/:no/subjects/:slug */
export type SubjectDetailDto = SubjectDto & { topics: TopicDto[] };
/** GET /api/v1/grades */
export type GradeDto = { id: string; no: string; title: string; level: string; subjects: SubjectDto[] };
export type ExerciseDto = { position: number; params: ExerciseParams };
/** GET /api/v1/lessons/:slug */
export type LessonDetailDto = LessonDto & {
  grade: Pick<GradeDto, 'id' | 'no' | 'title'>;
  subject: Pick<SubjectDto, 'id' | 'slug' | 'title'>;
  topic: Pick<TopicDto, 'id' | 'title'>;
  exercises: ExerciseDto[];
};
/** GET /api/v1/health */
export type HealthDto = { status: 'ok'; database: 'up' };
