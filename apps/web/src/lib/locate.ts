import {
  LESSONS, getTopic, gradeByNo, lessonsOf, subjectBySlug, topicIn, topicsOf,
  type GradeId, type LessonSlug, type SubjectId, type TopicId,
} from './lessons';
import { unitPart, type UnitPartId } from './unit-parts';
import { examBySlug, examsOf, type Exam } from './exams';

export interface Place {
  grade?: GradeId;
  subject?: SubjectId;
  topic?: TopicId;
  lesson?: LessonSlug;
  /** đang ở trang ôn tập cuối học kì của môn */
  review?: boolean;
  exam?: Exam;
  /** một phần của Unit Tiếng Anh có trang riêng */
  part?: { id: UnitPartId; name: string };
}

/** Lớp, môn, chủ đề, bài ứng với đường dẫn hiện tại: nguồn chung cho sidebar và thanh trên cùng */
export function locate(path: string): Place {
  const [root, gradeNo = '', subjectSlug = '', third, fourth = ''] = path.split('/').filter(Boolean);
  const grade = root === 'lop' ? gradeByNo(gradeNo) : undefined;
  const subject = grade && subjectBySlug(grade.id, subjectSlug);
  if (!subject) return { grade: grade?.id };
  const here = { grade: grade.id, subject: subject.id };
  if (third === 'chu-de') return { ...here, topic: topicIn(subject.id, fourth)?.id };
  if (third === 'on-tap') return { ...here, review: true, exam: examBySlug(subject.id, fourth) };
  const lesson = LESSONS.find((l) => l.slug === third && getTopic(l.topic).subject === subject.id);
  return { ...here, topic: lesson?.topic, lesson: lesson?.slug, part: lesson?.slug.startsWith('unit-') ? unitPart(fourth) : undefined };
}

/** Bài trước và bài sau theo thứ tự trong môn (hết chủ đề thì sang chủ đề kế tiếp) */
export function neighbours(slug: LessonSlug) {
  const { subject } = getTopic(LESSONS.find((l) => l.slug === slug)!.topic);
  const all = topicsOf(subject).flatMap((t) => lessonsOf(t.id));
  const i = all.findIndex((l) => l.slug === slug);
  return { prev: all[i - 1], next: all[i + 1] };
}

/** Đề trước và đề sau trong môn */
export function examNeighbours(exam: Exam) {
  const all = examsOf(exam.subject);
  const i = all.indexOf(exam);
  return { prev: all[i - 1], next: all[i + 1] };
}
