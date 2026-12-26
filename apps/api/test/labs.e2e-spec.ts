import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/bootstrap.js';
import { LabProgress } from '../src/labs/lab-progress.entity.js';

const URL = '/api/v1/labs/mach-den/progress';
const BODY = { version: 'v1', bench: { steps: [], layout: { R1: { x: 1, y: 2 } } }, steps: { done: [{ attempts: 2, answer: '0,5 A' }], attempts: 1 } };

describe('API bài đang làm ở phòng thí nghiệm (e2e)', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication<NestExpressApplication>();
    configureApp(app);
    await app.init();
  });
  afterAll(() => app?.close());

  const http = () => request(app.getHttpServer());
  const cookieOf = (res: request.Response) => (res.headers['set-cookie'] as unknown as string[])[0];
  const save = async (body: object = BODY, cookie = '') => {
    const res = await http().put(URL).set('Cookie', cookie).send(body).expect(204);
    return cookieOf(res).split(';')[0];
  };

  it('lưu rồi đọc lại bằng cookie được cấp', async () => {
    const res = await http().put(URL).send(BODY).expect(204);
    expect(cookieOf(res)).toMatch(/HttpOnly/);
    expect(cookieOf(res)).toMatch(/SameSite=Lax/);
    const read = await http().get(URL).set('Cookie', cookieOf(res).split(';')[0]).expect(200);
    expect(read.body).toEqual({ progress: BODY });
    expect(read.headers['cache-control']).toBe('no-store');
  });

  it('lưu lần nữa thì ghi đè, giữ nguyên mã, không thêm dòng', async () => {
    const cookie = await save();
    expect(await save({ ...BODY, bench: null, steps: null }, cookie)).toBe(cookie);
    const { body } = await http().get(URL).set('Cookie', cookie).expect(200);
    expect(body.progress).toEqual({ version: 'v1', bench: null, steps: null });
    expect(await app.get(DataSource).manager.countBy(LabProgress, { learnerId: cookie.split('=')[1] })).toBe(1);
  });

  it('nhiều lần lưu cùng lúc không lỗi', async () => {
    const cookie = await save();
    await Promise.all(Array.from({ length: 10 }, () => save(BODY, cookie)));
  });

  it('không có cookie, cookie hỏng, cookie người khác hoặc thí nghiệm khác thì không thấy bài', async () => {
    const cookie = await save();
    const empty = { progress: null };
    expect((await http().get(URL).expect(200)).body).toEqual(empty);
    expect((await http().get(URL).set('Cookie', "simbook_learner=' OR 1=1").expect(200)).body).toEqual(empty);
    expect((await http().get(URL).set('Cookie', await save()).expect(200)).body).toEqual({ progress: BODY });
    expect((await http().get('/api/v1/labs/khac/progress').set('Cookie', cookie).expect(200)).body).toEqual(empty);
    expect((await http().get(URL).set('Cookie', 'simbook_learner=00000000-0000-4000-8000-000000000000').expect(200)).body).toEqual(empty);
  });

  it('400 khi dữ liệu sai', async () => {
    await http().put('/api/v1/labs/Sai_Ten/progress').send(BODY).expect(400);
    await http().put(URL).send({ ...BODY, version: '' }).expect(400);
    await http().put(URL).send({ version: 'v1', steps: null }).expect(400);
    await http().put(URL).send({ ...BODY, steps: { done: [{ attempts: 0, answer: '' }], attempts: 0 } }).expect(400);
    await http().put(URL).send({ ...BODY, bench: { a: 'a\u0000b' } }).expect(400);
  });

  it('nhận bài dài hơn 100 KB, từ chối bài quá lớn', async () => {
    await save({ ...BODY, bench: { x: 'x'.repeat(300_000) } });
    await http().put(URL).send({ ...BODY, bench: { x: 'x'.repeat(600_000) } }).expect(413);
  });
});
