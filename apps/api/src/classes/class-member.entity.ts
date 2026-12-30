import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, type Relation } from 'typeorm';
import { Account } from '../account/account.entity.js';
import { SchoolClass } from './school-class.entity.js';

/** Học sinh đang ở trong lớp. Rời lớp thì xóa dòng, vào lại là dòng mới, nên quyền xem tính từ lần vào gần nhất (BR-013.1) */
@Entity('class_members')
export class ClassMember {
  @PrimaryColumn('uuid')
  classId: string;

  @Index()
  @PrimaryColumn('uuid')
  accountId: string;

  @ManyToOne(() => SchoolClass, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'class_id' })
  class: Relation<SchoolClass>;

  @ManyToOne(() => Account, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'account_id' })
  account: Relation<Account>;

  /** Giáo viên chỉ thấy mục nhật ký làm từ lúc này (BR-014.2) */
  @Column('timestamptz', { default: () => 'now()' })
  joinedAt: Date;
}
