import type { LabProgress as Progress } from '@simbook/types';
import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

/** Bài đang làm của một người học ở một thí nghiệm */
@Entity('lab_progress')
export class LabProgress {
  /** Mã ẩn danh trong cookie; khi có tài khoản thì gắn mã này với người dùng */
  @PrimaryColumn('uuid')
  learnerId: string;

  @PrimaryColumn('text')
  experimentId: string;

  @Column('text')
  version: string;

  /** JSON bất kỳ; khai `object` vì kiểu JSON đệ quy làm TypeORM suy luận vô hạn */
  @Column('jsonb', { nullable: true })
  bench: object | null;

  @Column('jsonb', { nullable: true })
  steps: Progress['steps'];

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
