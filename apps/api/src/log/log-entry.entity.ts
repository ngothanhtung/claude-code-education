import type { CheckEntry, LogEntry as Entry, LogResult, TrialQuestion } from '@simbook/types';
import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, type Relation } from 'typeorm';
import { Account } from '../account/account.entity.js';

/** pg trả numeric dạng chuỗi */
const decimal = { to: (v: number | null) => v, from: (v: string | null) => (v === null ? null : Number(v)) };

/**
 * Một lần kiểm tra một câu (luyen-de) hoặc một lượt thi đã nộp (thi-thu). Chỉ thêm, không sửa, không xóa.
 * Môn và đề không có khóa ngoại: danh sách đề chỉ có ở web, và nạp lại danh mục có thể xóa dòng môn học.
 */
@Entity('log_entries')
@Index(['accountId', 'doneAt', 'id'])
@Check('log_entries_shape', `CASE "kind"
  WHEN 'luyen-de' THEN num_nulls("question", "result", "answers") = 0 AND num_nonnulls("started_at", "score", "max_score", "essays", "questions") = 0
  WHEN 'thi-thu' THEN num_nulls("started_at", "score", "max_score", "essays", "questions") = 0 AND num_nonnulls("question", "result", "answers") = 0
  ELSE false END`)
@Check('log_entries_score', `"score" >= 0 AND "score" <= "max_score"`)
@Check('log_entries_time', `"started_at" <= "done_at"`)
@Check('log_entries_essays', `"essays" >= 0`)
@Check('log_entries_result', `"result" IN ('dung', 'mot-phan', 'sai')`)
@Check('log_entries_question', `"question" >= 1`)
export class LogEntry {
  /** Còn nhật ký thì không xóa được tài khoản, cho tới khi chốt cách xóa dữ liệu (CH-01) */
  @PrimaryColumn('uuid')
  accountId: string;

  /** Do trình duyệt tạo; chỉ cần duy nhất trong một tài khoản, để gửi lại không ghi hai lần */
  @PrimaryColumn('uuid')
  id: string;

  @ManyToOne(() => Account, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'account_id' })
  account: Relation<Account>;

  @Column('text')
  kind: Entry['kind'];

  @Column('text')
  subject: string;

  @Column('text')
  exam: string;

  @Column('text')
  revision: string;

  // ---------- chỉ có ở mục luyện đề ----------
  @Column('int', { nullable: true })
  question: number | null;

  @Column('text', { nullable: true })
  result: LogResult | null;

  /** Chữ như học sinh đã thấy: bản chụp có chủ đích, không đổi khi đề được sửa */
  @Column('jsonb', { nullable: true })
  answers: CheckEntry['answers'] | null;

  // ---------- chỉ có ở mục thi thử ----------
  @Column('timestamptz', { nullable: true })
  startedAt: Date | null;

  @Column('numeric', { precision: 5, scale: 2, nullable: true, transformer: decimal })
  score: number | null;

  @Column('numeric', { precision: 5, scale: 2, nullable: true, transformer: decimal })
  maxScore: number | null;

  /** Số bài tự luận của đề lúc thi, không được chấm */
  @Column('int', { nullable: true })
  essays: number | null;

  /** Từng câu theo thứ tự trong đề, là bản chụp như `answers` */
  @Column('jsonb', { nullable: true })
  questions: TrialQuestion[] | null;

  /** Lúc kiểm tra câu hoặc lúc nộp bài thi; `createdAt` là lúc máy chủ nhận */
  @Column('timestamptz')
  doneAt: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
