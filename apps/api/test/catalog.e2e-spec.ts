import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/bootstrap.js';
import { Exercise } from '../src/catalog/exercise.entity.js';
import { Lesson } from '../src/catalog/lesson.entity.js';
import { seedCatalog } from '../src/database/seeds/catalog.seed.js';
import catalog from '../src/database/seeds/catalog.json' with { type: 'json' };

describe('API danh mục (e2e)', () => {
  let app: NestExpressApplication;
  let db: DataSource;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication<NestExpressApplication>();
    configureApp(app);
    await app.init();
    db = app.get(DataSource);
    await seedCatalog(db);
  });

  afterAll(() => app?.close());

  const get = (path: string) => request(app.getHttpServer()).get(`/api/v1${path}`);

  it('entity khớp với migration', async () => {
    const { upQueries } = await db.driver.createSchemaBuilder().log();
    expect(upQueries.map((q) => q.query)).toEqual([]);
  });

  it('GET /health', async () => {
    const { body } = await get('/health').expect(200);
    expect(body).toEqual({ status: 'ok', database: 'up' });
  });

  it('GET /grades giữ đúng thứ tự của web', async () => {
    const { body } = await get('/grades').expect(200);
    expect(body.map((g: { no: string }) => g.no)).toEqual(catalog.grades.map((g) => g.no));
    expect(body.flatMap((g: { subjects: { id: string }[] }) => g.subjects.map((s) => s.id))).toEqual(
      catalog.subjects.map((s) => s.id),
    );
  });

  it('GET mọi môn trả đủ bài học', async () => {
    const slugs: string[] = [];
    for (const s of catalog.subjects) {
      const no = catalog.grades.find((g) => g.id === s.grade)!.no;
      const { body } = await get(`/grades/${no}/subjects/${s.slug}`).expect(200);
      expect(body.id).toBe(s.id);
      slugs.push(...body.topics.flatMap((t: { lessons: { slug: string }[] }) => t.lessons.map((l) => l.slug)));
    }
    expect(slugs.sort()).toEqual(catalog.lessons.map((l) => l.slug).sort());
  });

  it('GET mọi bài học trả đúng số liệu bài tập', async () => {
    for (const l of catalog.lessons) {
      const { body } = await get(`/lessons/${l.slug}`).expect(200);
      expect(body.topic.id).toBe(l.topic);
      expect(body.exercises).toEqual(l.exercises.map((params, i) => ({ position: i + 1, params })));
    }
  });

  it('404 khi không có môn hoặc bài', async () => {
    await get('/grades/5/subjects/vat-ly').expect(404);
    await get('/lessons/khong-co').expect(404);
  });

  it('seed chạy lại: khôi phục dữ liệu, xóa mục thừa, giữ nguyên id', async () => {
    const before = await db.manager.find(Exercise, { order: { id: 'ASC' } });
    await db.manager.update(Lesson, { slug: 'thau-kinh' }, { title: 'sai' });
    await db.manager.insert(Exercise, { lessonSlug: 'thau-kinh', position: 99, params: {} });
    await db.manager.insert(Lesson, {
      slug: 'bai-cu', topicId: 'quang-hoc', nav: 'x', title: 'x', summary: 'x', rule: { term: 'x', text: 'x' }, position: 999,
    });
    await seedCatalog(db);
    expect(await db.manager.find(Exercise, { order: { id: 'ASC' } })).toEqual(before);
    expect(await db.manager.countBy(Lesson, { slug: 'bai-cu' })).toBe(0);
    expect((await db.manager.findOneByOrFail(Lesson, { slug: 'thau-kinh' })).title).not.toBe('sai');
  });
});
