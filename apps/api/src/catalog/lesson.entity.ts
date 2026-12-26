import type { Rule } from '@simbook/types';
import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, type Relation } from 'typeorm';
import { Exercise } from './exercise.entity.js';
import { Topic } from './topic.entity.js';

@Entity('lessons')
export class Lesson {
  /** Cũng là URL của bài trên web: 'thau-kinh' */
  @PrimaryColumn('text')
  slug: string;

  @Index()
  @Column('text')
  topicId: string;

  @ManyToOne(() => Topic, (t) => t.lessons, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'topic_id' })
  topic: Relation<Topic>;

  /** Tên ngắn trong menu */
  @Column('text')
  nav: string;

  @Column('text')
  title: string;

  @Column('text')
  summary: string;

  /** Quy tắc cần nhớ; `text` có thể chứa LaTeX trong $…$ */
  @Column('jsonb')
  rule: Rule;

  @Column('int')
  position: number;

  @OneToMany(() => Exercise, (e) => e.lesson)
  exercises: Relation<Exercise[]>;
}
