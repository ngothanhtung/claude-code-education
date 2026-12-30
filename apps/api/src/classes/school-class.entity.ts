import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, type Relation } from 'typeorm';
import { Account } from '../account/account.entity.js';

/** Lớp của một giáo viên; học sinh tự vào bằng mã */
@Entity('classes')
@Check('classes_name_length', `char_length(btrim("name")) BETWEEN 1 AND 60`)
@Check('classes_code_format', `"code" ~ '^[A-Z0-9]{6}$'`)
export class SchoolClass {
  @PrimaryColumn('uuid', { default: () => 'uuidv7()' })
  id: string;

  @Index()
  @Column('uuid')
  teacherId: string;

  @ManyToOne(() => Account, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'teacher_id' })
  teacher: Relation<Account>;

  @Column('text')
  name: string;

  @Column('text', { unique: true })
  code: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
