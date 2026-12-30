import { z } from 'zod';

/** Lớp học và quyền xem nhật ký của giáo viên: hợp đồng dữ liệu chung của web và API (docs/tinh-nang/nhat-ky/05-srs.md) */

export const CLASS_NAME_MAX = 60;

/** POST /api/v1/classes */
export const newClassSchema = z.object({
  name: z.string().trim().min(1, 'Hãy nhập tên lớp').max(CLASS_NAME_MAX, `Tên lớp dài tối đa ${CLASS_NAME_MAX} ký tự`)
    .refine((s) => !s.includes('\0'), 'Tên lớp có ký tự không dùng được'),
});
export type NewClass = z.output<typeof newClassSchema>;

export const classIdSchema = z.uuid();
/** Mã lớp gõ thường, có dấu cách hay gạch nối đều được; mã sai dạng cũng chỉ báo "mã không đúng" */
export const classCodeSchema = z.string().max(100).transform((s) => s.toUpperCase().replace(/[^A-Z0-9]/g, ''));
/** POST /api/v1/classes/join */
export const joinClassSchema = z.object({ code: classCodeSchema });
export type JoinClass = z.output<typeof joinClassSchema>;

/** Lớp của giáo viên; `students`: số học sinh */
export type TaughtClassDto = { id: string; name: string; code: string; students: number };
/** Lớp mà học sinh đang ở; `teacher`: họ tên giáo viên */
export type JoinedClassDto = { id: string; name: string; teacher: string; joinedAt: string };
/** GET /api/v1/classes; `teacher`: tài khoản có quyền giáo viên */
export type MyClassesDto = { teacher: boolean; teaching: TaughtClassDto[]; joined: JoinedClassDto[] };
/** GET /api/v1/classes/by-code/:code: xem trước khi xác nhận vào lớp */
export type ClassPreviewDto = { name: string; teacher: string; joined: boolean };
/** Trả lời của POST /api/v1/classes/join; `already`: đã ở trong lớp từ trước */
export type JoinResultDto = { already: boolean; class: JoinedClassDto };

/** `username` null: tài khoản Google, không đặt lại mật khẩu được. `entries`, `lastDoneAt` chỉ tính từ lúc vào lớp */
export type ClassStudentDto = {
  id: string; displayName: string; username: string | null; joinedAt: string; entries: number; lastDoneAt: string | null;
};
/** GET /api/v1/classes/:id */
export type ClassDetailDto = { id: string; name: string; code: string; students: ClassStudentDto[] };
/** POST /api/v1/classes/:id/students/:student/password: mật khẩu tạm, chỉ có một lần này */
export type TempPasswordDto = { password: string };
