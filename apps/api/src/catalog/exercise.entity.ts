import type { ExerciseParams } from '@simbook/types';
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation, Unique } from 'typeorm';
import { Lesson } from './lesson.entity.js';

@Entity('exercises')
@Unique(['lessonSlug', 'position'])
export class Exercise {
  @PrimaryGeneratedColumn('identity')
  id: number;

  @Column('text')
  lessonSlug: string;

  @ManyToOne(() => Lesson, (l) => l.exercises, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lesson_slug' })
  lesson: Relation<Lesson>;

  /** Số bài tập, từ 1 */
  @Column('int')
  position: number;

  /** Bộ số liệu; mỗi bài học có cấu trúc riêng (type Params trong Lesson.tsx) */
  @Column('jsonb')
  params: ExerciseParams;
}
