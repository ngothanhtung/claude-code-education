import { catalogFileSchema } from '@simbook/types';
import { type DataSource, In, Not } from 'typeorm';
import { Exercise } from '../../catalog/exercise.entity.js';
import { Grade } from '../../catalog/grade.entity.js';
import { Lesson } from '../../catalog/lesson.entity.js';
import { Subject } from '../../catalog/subject.entity.js';
import { Topic } from '../../catalog/topic.entity.js';
import catalogJson from './catalog.json' with { type: 'json' };

/**
 * Đồng bộ danh mục từ catalog.json: thêm hoặc cập nhật theo khóa, xóa mục không còn trong file.
 * Chạy lại nhiều lần cho cùng kết quả; lỗi giữa chừng thì hoàn tác toàn bộ.
 */
export async function seedCatalog(db: DataSource) {
  const catalog = catalogFileSchema.parse(catalogJson);
  const grades = catalog.grades.map((g, position) => ({ ...g, position }));
  const subjects = catalog.subjects.map(({ grade, ...s }, position) => ({ ...s, gradeId: grade, position }));
  const topics = catalog.topics.map(({ subject, ...t }, position) => ({ ...t, subjectId: subject, position }));
  const lessons = catalog.lessons.map(({ topic, exercises: _, ...l }, position) => ({ ...l, topicId: topic, position }));
  const exercises = catalog.lessons.flatMap((l) =>
    l.exercises.map((params, i) => ({ lessonSlug: l.slug, position: i + 1, params })),
  );

  await db.transaction(async (tx) => {
    await tx.upsert(Grade, grades, ['id']);
    await tx.upsert(Subject, subjects, ['id']);
    await tx.upsert(Topic, topics, ['id']);
    await tx.upsert(Lesson, lessons, ['slug']);
    await tx.upsert(Exercise, exercises, ['lessonSlug', 'position']);

    for (const l of catalog.lessons) {
      const kept = l.exercises.map((_, i) => i + 1);
      await tx.delete(Exercise, { lessonSlug: l.slug, position: Not(In(kept)) });
    }
    await tx.delete(Lesson, { slug: Not(In(lessons.map((l) => l.slug))) });
    await tx.delete(Topic, { id: Not(In(topics.map((t) => t.id))) });
    await tx.delete(Subject, { id: Not(In(subjects.map((s) => s.id))) });
    await tx.delete(Grade, { id: Not(In(grades.map((g) => g.id))) });
  });

  return { grades: grades.length, subjects: subjects.length, topics: topics.length, lessons: lessons.length, exercises: exercises.length };
}
