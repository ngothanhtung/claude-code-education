import {
  LESSONS, getTopic, gradeByNo, lessonsOf, subjectBySlug, topicIn, topicsOf,
  type GradeId, type LessonSlug, type SubjectId, type TopicId,
} from './lessons';

export interface Place {
  grade?: GradeId;
  subject?: SubjectId;
  topic?: TopicId;
  lesson?: LessonSlug;
}

/** Lớp, môn, chủ đề, bài ứng với đường dẫn hiện tại: nguồn chung cho sidebar và thanh trên cùng */
export function locate(path: string): Place {
  const [root, gradeNo = '', subjectSlug = '', third, fourth = ''] = path.split('/').filter(Boolean);
  const grade = root === 'lop' ? gradeByNo(gradeNo) : undefined;
  const subject = grade && subjectBySlug(grade.id, subjectSlug);
  if (!subject) return { grade: grade?.id };
  const here = { grade: grade.id, subject: subject.id };
  if (third === 'chu-de') return { ...here, topic: topicIn(subject.id, fourth)?.id };
  const lesson = LESSONS.find((l) => l.slug === third && getTopic(l.topic).subject === subject.id);
  return { ...here, topic: lesson?.topic, lesson: lesson?.slug };
}

/** Bài trước và bài sau theo thứ tự trong môn (hết chủ đề thì sang chủ đề kế tiếp) */
export function neighbours(slug: LessonSlug) {
  const { subject } = getTopic(LESSONS.find((l) => l.slug === slug)!.topic);
  const all = topicsOf(subject).flatMap((t) => lessonsOf(t.id));
  const i = all.findIndex((l) => l.slug === slug);
  return { prev: all[i - 1], next: all[i + 1] };
}
