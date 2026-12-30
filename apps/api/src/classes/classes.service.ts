import { randomInt } from 'node:crypto';
import type {
  ClassDetailDto, ClassPreviewDto, JoinedClassDto, JoinResultDto, LogDetailDto, LogPageDto, MyClassesDto, TaughtClassDto, TempPasswordDto,
} from '@simbook/types';
import { ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { resetPassword } from '../account/reset-password.js';
import { LogService } from '../log/log.service.js';

/** Không có các chữ dễ nhìn nhầm khi chép từ bảng: 0 và O, 1, I và L */
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 6 }, () => LETTERS[randomInt(LETTERS.length)]).join('');

type JoinedRow = { id: string; name: string; teacher: string; joined_at: Date };
const joinedDto = (r: JoinedRow): JoinedClassDto => ({ id: r.id, name: r.name, teacher: r.teacher, joinedAt: r.joined_at.toISOString() });
const JOINED = `SELECT c.id, c.name, t.display_name AS teacher, m.joined_at
  FROM class_members m JOIN classes c ON c.id = m.class_id JOIN accounts t ON t.id = c.teacher_id`;

/** Sắp như danh sách lớp: theo tên gọi (chữ cuối) rồi tới họ tên */
const vi = new Intl.Collator('vi');
const givenName = (s: string) => s.trim().split(/\s+/).at(-1)!;
const byName = (a: { displayName: string }, b: { displayName: string }) =>
  vi.compare(givenName(a.displayName), givenName(b.displayName)) || vi.compare(a.displayName, b.displayName);

@Injectable()
export class ClassesService {
  private readonly logger = new Logger(ClassesService.name);

  constructor(@InjectDataSource() private readonly db: DataSource, private readonly log: LogService) {}

  async isTeacher(accountId: string): Promise<boolean> {
    return (await this.db.query('SELECT 1 FROM accounts WHERE id = $1 AND teacher_since IS NOT NULL', [accountId])).length > 0;
  }

  async mine(accountId: string): Promise<MyClassesDto> {
    const teacher = await this.isTeacher(accountId);
    const teaching: TaughtClassDto[] = teacher ? await this.db.query(
      `SELECT c.id, c.name, c.code, count(m.account_id)::int AS students FROM classes c LEFT JOIN class_members m ON m.class_id = c.id
       WHERE c.teacher_id = $1 GROUP BY c.id ORDER BY c.created_at, c.id`, [accountId]) : [];
    const joined: JoinedRow[] = await this.db.query(`${JOINED} WHERE m.account_id = $1 ORDER BY m.joined_at, c.id`, [accountId]);
    return { teacher, teaching, joined: joined.map(joinedDto) };
  }

  // ---------- giáo viên: mọi câu đều lọc theo teacher_id, lớp của người khác báo như không tồn tại ----------
  async create(teacherId: string, name: string): Promise<TaughtClassDto> {
    for (let i = 0; i < 5; i++) {
      const [row] = await this.db.query(
        'INSERT INTO classes (teacher_id, name, code) VALUES ($1, $2, $3) ON CONFLICT (code) DO NOTHING RETURNING id, name, code', [teacherId, name, newCode()]);
      if (row) return { ...row, students: 0 };
    }
    throw new Error('Không tạo được mã lớp chưa dùng');
  }

  async detail(teacherId: string, classId: string): Promise<ClassDetailDto> {
    const { id, name, code } = await this.own(teacherId, classId);
    const rows: { id: string; display_name: string; username: string | null; joined_at: Date; entries: number; last: Date | null }[] = await this.db.query(
      `SELECT a.id, a.display_name, a.username, m.joined_at, count(e.id)::int AS entries, max(e.done_at) AS last
       FROM class_members m JOIN accounts a ON a.id = m.account_id
       LEFT JOIN log_entries e ON e.account_id = m.account_id AND e.done_at >= m.joined_at
       WHERE m.class_id = $1 GROUP BY a.id, m.joined_at`, [classId]);
    return {
      id, name, code,
      students: rows.map((r) => ({
        id: r.id, displayName: r.display_name, username: r.username, joinedAt: r.joined_at.toISOString(), entries: r.entries, lastDoneAt: r.last?.toISOString() ?? null,
      })).sort(byName),
    };
  }

  async removeStudent(teacherId: string, classId: string, studentId: string): Promise<void> {
    await this.own(teacherId, classId);
    await this.leave(studentId, classId);
  }

  async studentLog(teacherId: string, classId: string, studentId: string, before?: string): Promise<LogPageDto> {
    const m = await this.member(teacherId, classId, studentId);
    return this.log.list(studentId, before, m.joined_at);
  }

  async studentEntry(teacherId: string, classId: string, studentId: string, entryId: string): Promise<LogDetailDto> {
    const m = await this.member(teacherId, classId, studentId);
    return this.log.get(studentId, entryId, m.joined_at);
  }

  async resetStudentPassword(teacherId: string, classId: string, studentId: string): Promise<TempPasswordDto> {
    const m = await this.member(teacherId, classId, studentId);
    const password = m.username && await resetPassword(this.db, m.username);
    if (!password) throw new ForbiddenException('Tài khoản đăng nhập bằng Google không có mật khẩu SimBook');
    this.logger.log(`Giáo viên ${teacherId} đặt lại mật khẩu của ${studentId}`);
    return { password };
  }

  // ---------- học sinh ----------
  async preview(accountId: string, code: string): Promise<ClassPreviewDto> {
    const c = await this.byCode(code);
    const joined = await this.db.query('SELECT 1 FROM class_members WHERE class_id = $1 AND account_id = $2', [c.id, accountId]);
    return { name: c.name, teacher: c.teacher, joined: joined.length > 0 };
  }

  async join(accountId: string, code: string): Promise<JoinResultDto> {
    const c = await this.byCode(code);
    // Giáo viên đặt lại được mật khẩu của người trong lớp, nên tài khoản giáo viên không được ở trong lớp của người khác.
    // Khóa dòng tài khoản để không chen ngang với lệnh cấp quyền (teacher.ts)
    const added = await this.db.transaction(async (tx) => {
      const [me] = await tx.query('SELECT teacher_since FROM accounts WHERE id = $1 FOR UPDATE', [accountId]);
      if (me.teacher_since) throw new ForbiddenException('Tài khoản giáo viên không vào lớp như học sinh được');
      return tx.query('INSERT INTO class_members (class_id, account_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING class_id', [c.id, accountId]);
    });
    const [row]: JoinedRow[] = await this.db.query(`${JOINED} WHERE m.class_id = $1 AND m.account_id = $2`, [c.id, accountId]);
    if (!row) throw new NotFoundException('Bạn vừa ra khỏi lớp này');
    return { already: !added.length, class: joinedDto(row) };
  }

  async leave(accountId: string, classId: string): Promise<void> {
    await this.db.query('DELETE FROM class_members WHERE class_id = $1 AND account_id = $2', [classId, accountId]);
  }

  // ---------- nội bộ ----------
  private async own(teacherId: string, classId: string): Promise<{ id: string; name: string; code: string }> {
    const [row] = await this.db.query('SELECT id, name, code FROM classes WHERE id = $1 AND teacher_id = $2', [classId, teacherId]);
    if (!row) throw new NotFoundException('Không tìm thấy lớp');
    return row;
  }

  /** Học sinh đang ở trong lớp của giáo viên này (BR-014.1) */
  private async member(teacherId: string, classId: string, studentId: string): Promise<{ username: string | null; joined_at: Date }> {
    const [row] = await this.db.query(
      `SELECT a.username, m.joined_at
       FROM class_members m JOIN classes c ON c.id = m.class_id JOIN accounts a ON a.id = m.account_id
       WHERE c.id = $1 AND c.teacher_id = $2 AND m.account_id = $3`, [classId, teacherId, studentId]);
    if (!row) throw new NotFoundException('Không tìm thấy học sinh trong lớp');
    return row;
  }

  /** Lớp của người đã bị thu hồi quyền giáo viên không nhận thêm học sinh */
  private async byCode(code: string): Promise<{ id: string; name: string; teacher: string }> {
    const [row] = await this.db.query(
      `SELECT c.id, c.name, t.display_name AS teacher FROM classes c JOIN accounts t ON t.id = c.teacher_id
       WHERE c.code = $1 AND t.teacher_since IS NOT NULL`, [code]);
    if (!row) throw new NotFoundException('Mã lớp không đúng');
    return row;
  }
}
