import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, type Relation } from 'typeorm';
import { Lesson } from './lesson.entity.js';
import { Subject } from './subject.entity.js';

@Entity('topics')
export class Topic {
  /** 'quang-hoc' */
  @PrimaryColumn('text')
  id: string;

  @Index()
  @Column('text')
  subjectId: string;

  @ManyToOne(() => Subject, (s) => s.topics, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'subject_id' })
  subject: Relation<Subject>;

  @Column('text')
  title: string;

  @Column('text')
  intro: string;

  @Column('int')
  position: number;

  @OneToMany(() => Lesson, (l) => l.topic)
  lessons: Relation<Lesson[]>;
}
