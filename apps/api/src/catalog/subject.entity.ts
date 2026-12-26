import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, type Relation, Unique } from 'typeorm';
import { Grade } from './grade.entity.js';
import { Topic } from './topic.entity.js';

@Entity('subjects')
@Unique(['gradeId', 'slug'])
export class Subject {
  /** 'vat-ly-9' */
  @PrimaryColumn('text')
  id: string;

  /** Đoạn URL, chỉ duy nhất trong một lớp: 'vat-ly' */
  @Column('text')
  slug: string;

  @Column('text')
  gradeId: string;

  @ManyToOne(() => Grade, (g) => g.subjects, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'grade_id' })
  grade: Relation<Grade>;

  @Column('text')
  title: string;

  @Column('text')
  note: string;

  @Column('boolean')
  calculator: boolean;

  @Column('boolean')
  periodicTable: boolean;

  @Column('int')
  position: number;

  @OneToMany(() => Topic, (t) => t.subject)
  topics: Relation<Topic[]>;
}
