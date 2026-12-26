import type { GradeDto, LessonDetailDto, LessonDto, SubjectDetailDto, SubjectDto } from '@simbook/types';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Grade } from './grade.entity.js';
import { Lesson } from './lesson.entity.js';
import { Subject } from './subject.entity.js';

const toSubject = ({ id, slug, title, note, calculator, periodicTable }: Subject): SubjectDto => ({
  id, slug, title, note, calculator, periodicTable,
});

const toLesson = ({ slug, nav, title, summary, rule }: Lesson): LessonDto => ({ slug, nav, title, summary, rule });

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(Grade) private readonly grades: Repository<Grade>,
    @InjectRepository(Subject) private readonly subjects: Repository<Subject>,
    @InjectRepository(Lesson) private readonly lessons: Repository<Lesson>,
  ) {}

  async listGrades(): Promise<GradeDto[]> {
    const grades = await this.grades.find({
      relations: { subjects: true },
      order: { position: 'ASC', subjects: { position: 'ASC' } },
    });
    return grades.map(({ id, no, title, level, subjects }) => ({
      id, no, title, level, subjects: subjects.map(toSubject),
    }));
  }

  async getSubject(gradeNo: string, slug: string): Promise<SubjectDetailDto> {
    const subject = await this.subjects.findOne({
      where: { slug, grade: { no: gradeNo } },
      relations: { topics: { lessons: true } },
      order: { topics: { position: 'ASC', lessons: { position: 'ASC' } } },
    });
    if (!subject) throw new NotFoundException(`Không tìm thấy môn "${slug}" của lớp ${gradeNo}`);
    return {
      ...toSubject(subject),
      topics: subject.topics.map(({ id, title, intro, lessons }) => ({
        id, title, intro, lessons: lessons.map(toLesson),
      })),
    };
  }

  async getLesson(slug: string): Promise<LessonDetailDto> {
    const lesson = await this.lessons.findOne({
      where: { slug },
      relations: { topic: { subject: { grade: true } }, exercises: true },
      order: { exercises: { position: 'ASC' } },
    });
    if (!lesson) throw new NotFoundException(`Không tìm thấy bài học "${slug}"`);
    const { topic, exercises } = lesson;
    const { subject } = topic;
    const { grade } = subject;
    return {
      ...toLesson(lesson),
      grade: { id: grade.id, no: grade.no, title: grade.title },
      subject: { id: subject.id, slug: subject.slug, title: subject.title },
      topic: { id: topic.id, title: topic.title },
      exercises: exercises.map(({ position, params }) => ({ position, params })),
    };
  }
}
