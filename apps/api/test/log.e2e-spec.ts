import { randomUUID } from 'node:crypto';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/bootstrap.js';

let count = 0;

describe('Nhật ký luyện đề (e2e)', () => {
  let app: NestExpressApplication;
  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication<NestExpressApplication>();
    configureApp(app);
    await app.init();
  });
  afterAll(() => app?.close());

  const http = () => request(app.getHttpServer());
  const student = async () => {
    const res = await http().post('/api/v1/account/register')
      .send({ displayName: 'Học sinh', username: `log${++count}.${process.pid}`, password: '12345678' }).expect(201);
    return { id: res.body.account.id as string, cookie: (res.headers['set-cookie'] as unknown as string[])[0].split(';')[0] };
  };
  type Student = Awaited<ReturnType<typeof student>>;
  const entry = (s: Student, over: object = {}) => ({
    account: s.id, kind: 'luyen-de', subject: 'toan-9', exam: 'hoc-ki-1', revision: 'abc', question: 4, result: 'sai',
    answers: [{ text: 'B. $x = 2$', ok: false }], doneAt: '2026-12-01T01:00:00.000Z', ...over,
  });
  const put = (s: Student, body: object, id: string = randomUUID()) => http().put(`/api/v1/log/${id}`).set('Cookie', s.cookie).send(body);
  const list = async (s: Student, query = '') => (await http().get(`/api/v1/log${query}`).set('Cookie', s.cookie).expect(200)).body;

  it('US-010/AC-02: tài khoản mới có nhật ký trống', async () => {
    expect(await list(await student())).toEqual({ entries: [], next: null });
  });

  it('US-006/AC-01, US-010/AC-06: ghi rồi xem lại đủ thông tin', async () => {
    const s = await student();
    const id = randomUUID();
    const { account: _, ...body } = entry(s);
    await put(s, entry(s), id).expect(204);
    const { answers, ...item } = body;
    expect(await list(s)).toEqual({ entries: [{ id, ...item }], next: null });
    const res = await http().get(`/api/v1/log/${id}`).set('Cookie', s.cookie).expect(200);
    expect(res.body).toEqual({ id, ...item, answers });
    expect(res.headers['cache-control']).toBe('no-store');
  });

  it('US-006/AC-02, AC-07: làm lại thì thêm mục, có kết quả đúng một phần', async () => {
    const s = await student();
    await put(s, entry(s)).expect(204);
    await put(s, entry(s, { result: 'mot-phan', doneAt: '2026-12-01T01:05:00.000Z' })).expect(204);
    expect((await list(s)).entries.map((e: { result: string }) => e.result)).toEqual(['mot-phan', 'sai']);
  });

  it('SRS-12: gửi lại cùng mã, kể cả cùng lúc, chỉ có một mục và giữ nội dung đầu', async () => {
    const s = await student();
    const id = randomUUID();
    await put(s, entry(s), id).expect(204);
    await Promise.all(Array.from({ length: 5 }, () => put(s, entry(s, { result: 'dung' }), id).expect(204)));
    const { entries } = await list(s);
    expect(entries).toHaveLength(1);
    expect(entries[0].result).toBe('sai');
  });

  it('US-006/AC-03, SRS-11: chưa đăng nhập hoặc bài của tài khoản khác thì không ghi', async () => {
    const [a, b] = [await student(), await student()];
    await http().put(`/api/v1/log/${randomUUID()}`).send(entry(a)).expect(401);
    await put(b, entry(a)).expect(409);
    expect((await list(a)).entries).toEqual([]);
    expect((await list(b)).entries).toEqual([]);
  });

  it('US-010/AC-04, AC-08: người khác và khách không xem được, không biết mục có tồn tại', async () => {
    const [a, b] = [await student(), await student()];
    const id = randomUUID();
    await put(a, entry(a), id).expect(204);
    const other = await http().get(`/api/v1/log/${id}`).set('Cookie', b.cookie).expect(404);
    const none = await http().get(`/api/v1/log/${randomUUID()}`).set('Cookie', b.cookie).expect(404);
    expect(other.body).toEqual(none.body);
    expect((await list(b)).entries).toEqual([]);
    await http().get(`/api/v1/log/${id}`).expect(401);
    await http().get('/api/v1/log').expect(401);
  });

  it('SRS-11: hai người dùng trùng mã mục thì mỗi người có mục riêng', async () => {
    const [a, b] = [await student(), await student()];
    const id = randomUUID();
    await put(a, entry(a), id).expect(204);
    await put(b, entry(b, { result: 'dung' }), id).expect(204);
    expect((await list(a)).entries[0].result).toBe('sai');
    expect((await list(b)).entries[0].result).toBe('dung');
  });

  it('US-010/AC-07: không có thao tác sửa hay xóa', async () => {
    const s = await student();
    const id = randomUUID();
    await put(s, entry(s), id).expect(204);
    await http().delete(`/api/v1/log/${id}`).set('Cookie', s.cookie).expect(404);
    await http().patch(`/api/v1/log/${id}`).set('Cookie', s.cookie).send({}).expect(404);
    expect((await list(s)).entries).toHaveLength(1);
  });

  it('SRS-13: thời điểm muộn hơn giờ máy chủ thì dùng giờ máy chủ', async () => {
    const s = await student();
    await put(s, entry(s, { doneAt: '2999-01-01T00:00:00.000Z' })).expect(204);
    const at = Date.parse((await list(s)).entries[0].doneAt);
    expect(Math.abs(Date.now() - at)).toBeLessThan(60_000);
  });

  it('SRS-16: 50 mục mỗi lần, lấy tiếp không trùng, không sót, kể cả khi cùng thời điểm', async () => {
    const s = await student();
    for (let i = 0; i < 53; i++) await put(s, entry(s, { question: i + 1 })).expect(204);
    const one = await list(s);
    expect(one.entries).toHaveLength(50);
    const two = await list(s, `?before=${one.next}`);
    expect(two).toMatchObject({ next: null });
    expect(new Set([...one.entries, ...two.entries].map((e: { question: number }) => e.question)).size).toBe(53);
  });

  const trial = (s: Student, over: object = {}) => ({
    account: s.id, kind: 'thi-thu', subject: 'toan-5', exam: 'de-1', revision: 'abc', score: 3.35, maxScore: 4, essays: 3,
    startedAt: '2026-12-01T01:00:00.000Z', doneAt: '2026-12-01T01:30:00.000Z',
    questions: [{ result: 'dung', answers: [{ text: 'A. 1', ok: true }] }, { result: 'chua-tra-loi', answers: [] }], ...over,
  });

  it('US-007/AC-01, AC-02, AC-03, US-010/AC-01, AC-06: ghi lượt thi, xem chung danh sách với luyện đề', async () => {
    const s = await student();
    const id = randomUUID();
    await put(s, trial(s), id).expect(204);
    await put(s, entry(s, { doneAt: '2026-12-01T01:10:00.000Z' })).expect(204);
    const { account: _, questions, ...item } = trial(s);
    const { entries } = await list(s);
    expect(entries.map((e: { kind: string }) => e.kind)).toEqual(['thi-thu', 'luyen-de']);
    expect(entries[0]).toEqual({ id, ...item });
    const res = await http().get(`/api/v1/log/${id}`).set('Cookie', s.cookie).expect(200);
    expect(res.body).toEqual({ id, ...item, questions });
  });

  it('US-007/AC-07: thi lại có hai mục, mỗi mục giữ điểm riêng; gửi lại cùng mã thì giữ lần đầu', async () => {
    const s = await student();
    const id = randomUUID();
    await put(s, trial(s), id).expect(204);
    await put(s, trial(s, { score: 1 }), id).expect(204);
    await put(s, trial(s, { score: 4, startedAt: '2026-12-01T02:00:00.000Z', doneAt: '2026-12-01T02:20:00.000Z' })).expect(204);
    expect((await list(s)).entries.map((e: { score: number }) => e.score)).toEqual([4, 3.35]);
  });

  it('SRS-11, US-010/AC-04: lượt thi của người khác không ghi được, không xem được', async () => {
    const [a, b] = [await student(), await student()];
    const id = randomUUID();
    await put(b, trial(a)).expect(409);
    await put(a, trial(a), id).expect(204);
    await http().get(`/api/v1/log/${id}`).set('Cookie', b.cookie).expect(404);
  });

  it('SRS-13: đồng hồ máy chạy nhanh thì lùi cả lúc bắt đầu, giữ đúng thời gian làm bài', async () => {
    const s = await student();
    await put(s, trial(s, { startedAt: '2999-01-01T00:00:00.000Z', doneAt: '2999-01-01T00:30:00.000Z' })).expect(204);
    const [e] = (await list(s)).entries;
    expect(Math.abs(Date.now() - Date.parse(e.doneAt))).toBeLessThan(60_000);
    expect(Date.parse(e.doneAt) - Date.parse(e.startedAt)).toBe(30 * 60_000);
  });

  it('400 khi lượt thi sai dạng', async () => {
    const s = await student();
    for (const over of [{ score: 5 }, { score: -1 }, { startedAt: '2026-12-01T03:00:00.000Z' }, { questions: [] }, { essays: -1 },
      { questions: [{ result: 'dung', answers: [] }] }, { questions: [{ result: 'chua-tra-loi', answers: [{ text: 'a', ok: false }] }] },
      { startedAt: undefined }]) await put(s, trial(s, over)).expect(400);
    await put(s, entry(s, { result: 'chua-tra-loi' })).expect(400);
  });

  it('cơ sở dữ liệu từ chối mục thiếu phần của loại đó', async () => {
    const s = await student();
    const add = (kind: string) => app.get(DataSource).query(
      `INSERT INTO log_entries (account_id, id, kind, subject, exam, revision, done_at) VALUES ($1, $2, $3, 'toan-5', 'de-1', 'x', now())`, [s.id, randomUUID(), kind]);
    for (const kind of ['luyen-de', 'thi-thu', 'khac']) await expect(add(kind)).rejects.toThrow(/log_entries_shape/);
  });

  it('400 khi dữ liệu sai', async () => {
    const s = await student();
    for (const over of [{ question: 0 }, { result: 'gần đúng' }, { answers: [] }, { subject: 'Toán' }, { kind: 'khac' }, { doneAt: 'hôm qua' },
      { answers: [{ text: 'a\u0000', ok: true }] }]) await put(s, entry(s, over)).expect(400);
    await put(s, entry(s), 'khong-phai-ma').expect(400);
    await http().get('/api/v1/log?before=x').set('Cookie', s.cookie).expect(400);
  });

  it('cơ sở dữ liệu từ chối xóa tài khoản còn nhật ký', async () => {
    const s = await student();
    await put(s, entry(s)).expect(204);
    await expect(app.get(DataSource).query('DELETE FROM accounts WHERE id = $1', [s.id])).rejects.toThrow(/foreign key/);
  });
});
