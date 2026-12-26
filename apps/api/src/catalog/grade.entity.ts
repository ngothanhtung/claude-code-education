import { Column, Entity, OneToMany, PrimaryColumn, type Relation } from 'typeorm';
import { Subject } from './subject.entity.js';

@Entity('grades')
export class Grade {
  /** 'lop-9' */
  @PrimaryColumn('text')
  id: string;

  /** Số lớp trong URL: '9' */
  @Column('text', { unique: true })
  no: string;

  @Column('text')
  title: string;

  @Column('text')
  level: string;

  @Column('int')
  position: number;

  @OneToMany(() => Subject, (s) => s.grade)
  subjects: Relation<Subject[]>;
}
