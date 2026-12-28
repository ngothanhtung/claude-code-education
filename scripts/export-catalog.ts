/**
 * Xuất danh mục bài học của web (lessons.ts + các exercises.ts) thành catalog.json để API nạp vào Postgres.
 * Web là nguồn duy nhất: không sửa catalog.json bằng tay.
 *   npm run catalog:export   ghi lại file
 *   npm run catalog:check    báo lỗi nếu file đã cũ
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { GRADES, LESSONS, SUBJECTS, TOPICS, trailOf } from '../apps/web/src/lib/lessons.ts';

const root = join(import.meta.dirname, '..');
const target = join(root, 'apps/api/src/database/seeds/catalog.json');

const lessons = [];
for (const { slug, topic, nav, title, summary, rule } of LESSONS) {
  const trail = trailOf(slug);
  const dir = join(root, 'apps/web/src/lessons', trail.grade.id, trail.subject.slug, topic, slug);
  // 8 bài Toán 5 đầu tiên không có bộ bài tập soạn sẵn
  const read = async (file: string): Promise<object[]> => (existsSync(file) ? (await import(file)).EXERCISES : []);
  const exercises = await read(join(dir, 'exercises.ts'));
  // Tiếng Anh: mỗi Unit có ba phần, mỗi phần một bộ bài tập
  for (const phan of ['tu-vung', 'phat-am', 'ngu-phap']) {
    for (const e of await read(join(dir, phan, 'exercises.ts'))) exercises.push({ phan, ...e });
  }
  lessons.push({ slug, topic, nav, title, summary, rule, exercises });
}

const json = `${JSON.stringify({ grades: GRADES, subjects: SUBJECTS, topics: TOPICS, lessons }, null, 2)}\n`;
const count = `${lessons.length} bài học, ${lessons.reduce((n, l) => n + l.exercises.length, 0)} bài tập`;

if (process.argv.includes('--check')) {
  if (!existsSync(target) || readFileSync(target, 'utf8') !== json) {
    console.error('catalog.json đã cũ. Chạy: npm run catalog:export');
    process.exit(1);
  }
  console.log(`catalog.json khớp với web (${count})`);
} else {
  writeFileSync(target, json);
  console.log(`Đã ghi catalog.json (${count})`);
}
