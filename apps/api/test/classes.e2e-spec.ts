import { randomUUID } from 'node:crypto';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { setTeacher } from '../src/account/teacher.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/bootstrap.js';

let count = 0;
const PASSWORD = '12345678';

describe('Lớp và giáo viên (e2e)', () => {
  let app: NestExpressApplication;
  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication<NestExpressApplication>();
    configureApp(app);
    await app.init();
  });
  afterAll(() => app?.close());

  const db = () => app.get(DataSource);
  const http = () => request(app.getHttpServer());
  const cookieOf = (res: request.Response) => (res.headers['set-cookie'] as unknown as string[])[0].split(';')[0];
  const student = async (displayName = 'Học sinh') => {
    const username = `lop${++count}.${process.pid}`;
    const res = await http().post('/api/v1/account/register').send({ displayName, username, password: PASSWORD }).expect(201);
    return { id: res.body.account.id as string, username, cookie: cookieOf(res) };
  };
  type Person = Awaited<ReturnType<typeof student>>;
  const teacher = async (name = 'Cô Lan') => {
    const t = await student(name);
    expect(await setTeacher(db(), t.username, true)).toBe('xong');
    return t;
  };
  const call = (p: Person, method: 'get' | 'post' | 'delete', path: string, body?: object) => {
    const r = http()[method](`/api/v1/classes${path}`).set('Cookie', p.cookie);
    return body ? r.send(body) : r;
  };
  const create = async (t: Person, name = '9A') => (await call(t, 'post', '', { name }).expect(201)).body as { id: string; code: string; name: string };
  const join = (s: Person, code: string) => call(s, 'post', '/join', { code });
  const detail = async (t: Person, id: string) => (await call(t, 'get', `/${id}`).expect(200)).body;
  const mine = async (p: Person) => (await call(p, 'get', '').expect(200)).body;
  const log = async (s: Person, doneAt = new Date(), over: object = {}) => {
    const id = randomUUID();
    await http().put(`/api/v1/log/${id}`).set('Cookie', s.cookie).send({
      account: s.id, kind: 'luyen-de', subject: 'toan-9', exam: 'hoc-ki-1', revision: 'abc', question: 4, result: 'sai',
      answers: [{ text: 'B. 2', ok: false }], doneAt: doneAt.toISOString(), ...over,
    }).expect(204);
    return id;
  };
  const ownLog = async (s: Person) => (await http().get('/api/v1/log').set('Cookie', s.cookie).expect(200)).body.entries as { id: string }[];
  /** Lùi lúc vào lớp, để có mục làm sau khi vào mà không phải chờ */
  const joinedAgo = (classId: string, s: Person, minutes: number) =>
    db().query(`UPDATE class_members SET joined_at = now() - $3 * interval '1 minute' WHERE class_id = $1 AND account_id = $2`, [classId, s.id, minutes]);
  const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000);

  describe('Quyền giáo viên', () => {
    it('GĐ-01: cấp và thu hồi theo tên đăng nhập hoặc mã tài khoản, có hiệu lực ngay', async () => {
      const p = await student();
      expect((await mine(p)).teacher).toBe(false);
      expect(await setTeacher(db(), p.id, true)).toBe('xong');
      expect((await mine(p)).teacher).toBe(true);
      const c = await create(p);
      expect(await setTeacher(db(), p.username.toUpperCase(), false)).toBe('xong');
      await call(p, 'get', `/${c.id}`).expect(403);
      await call(p, 'post', '', { name: '9B' }).expect(403);
      await join(await student(), c.code).expect(404);
      expect(await setTeacher(db(), 'khong-co-ai', true)).toBe('khong-co');
    });

    it('SRS-41: đang ở trong một lớp thì không cấp quyền giáo viên; giáo viên không vào lớp như học sinh', async () => {
      const [t, s, other] = [await teacher(), await student(), await teacher()];
      const c = await create(t);
      await join(s, c.code).expect(200);
      expect(await setTeacher(db(), s.username, true)).toBe('dang-o-lop');
      expect((await mine(s)).teacher).toBe(false);
      await join(other, c.code).expect(403);
      await join(t, c.code).expect(403);
    });
  });

  describe('Tạo lớp', () => {
    it('US-011/AC-01, AC-02, US-014/AC-05: lớp mới có mã riêng, chưa có học sinh', async () => {
      const t = await teacher();
      const [a, b] = [await create(t, ' 9A '), await create(t, '9B')];
      expect(a.name).toBe('9A');
      expect(a.code).toMatch(/^[A-HJKMNP-Z2-9]{6}$/);
      expect(b.code).not.toBe(a.code);
      expect(await detail(t, a.id)).toEqual({ id: a.id, name: '9A', code: a.code, students: [] });
      expect((await mine(t)).teaching.map((c: { name: string; students: number }) => [c.name, c.students])).toEqual([['9A', 0], ['9B', 0]]);
    });

    it('US-011/AC-03, AC-04: học sinh, khách và tên trống bị từ chối', async () => {
      const [t, s] = [await teacher(), await student()];
      await call(s, 'post', '', { name: '9A' }).expect(403);
      await http().post('/api/v1/classes').send({ name: '9A' }).expect(401);
      for (const name of ['', '   ', 'a'.repeat(61), 'a\u0000']) await call(t, 'post', '', { name }).expect(400);
      await http().post('/api/v1/classes').set('Cookie', t.cookie).type('form').send('name=9A').expect(415);
      expect((await mine(t)).teaching).toEqual([]);
    });
  });

  describe('Vào lớp và rời lớp', () => {
    it('US-012/AC-01, AC-04: xem trước thì chưa vào; xác nhận mới có trong danh sách', async () => {
      const [t, s] = [await teacher('Cô Lan'), await student('Minh Anh')];
      const c = await create(t);
      const typed = encodeURIComponent(` ${c.code.toLowerCase().slice(0, 3)}-${c.code.slice(3)} `);
      expect((await call(s, 'get', `/by-code/${typed}`).expect(200)).body).toEqual({ name: '9A', teacher: 'Cô Lan', joined: false });
      expect((await detail(t, c.id)).students).toEqual([]);
      const { body } = await join(s, c.code).expect(200);
      expect(body).toEqual({ already: false, class: { id: c.id, name: '9A', teacher: 'Cô Lan', joinedAt: expect.any(String) } });
      expect((await detail(t, c.id)).students).toEqual([
        { id: s.id, displayName: 'Minh Anh', username: s.username, joinedAt: body.class.joinedAt, entries: 0, lastDoneAt: null },
      ]);
      expect((await mine(s)).joined).toEqual([body.class]);
    });

    it('US-012/AC-02, BR-012.1: nhập lại mã, kể cả cùng lúc, vẫn một chỗ và ngày vào không đổi', async () => {
      const [t, s] = [await teacher(), await student()];
      const c = await create(t);
      const first = (await join(s, c.code).expect(200)).body;
      const again = await Promise.all([1, 2, 3].map(() => join(s, c.code).expect(200)));
      for (const r of again) expect(r.body).toEqual({ already: true, class: first.class });
      expect((await call(s, 'get', `/by-code/${c.code}`).expect(200)).body.joined).toBe(true);
      expect((await detail(t, c.id)).students).toHaveLength(1);
    });

    it('US-012/AC-03: mã sai', async () => {
      const s = await student();
      for (const code of ['000000', 'x', '']) await join(s, code).expect(404);
      await call(s, 'get', '/by-code/000000').expect(404);
      expect((await mine(s)).joined).toEqual([]);
    });

    it('US-012/AC-05, US-015/AC-02: ở nhiều lớp; ra khỏi lớp này không ảnh hưởng lớp kia', async () => {
      const [t, other, s] = [await teacher(), await teacher('Thầy Nam'), await student()];
      const [a, b, c] = [await create(t, '9A'), await create(t, '9B'), await create(other, 'Lý 9')];
      for (const x of [a, b, c]) await join(s, x.code).expect(200);
      expect((await mine(s)).joined).toHaveLength(3);
      await call(t, 'delete', `/${a.id}/students/${s.id}`).expect(204);
      await call(t, 'get', `/${a.id}/students/${s.id}/log`).expect(404);
      await call(t, 'get', `/${b.id}/students/${s.id}/log`).expect(200);
      expect((await detail(other, c.id)).students).toHaveLength(1);
    });

    it('US-013/AC-01, US-015/AC-01: rời lớp thì giáo viên không xem được nữa, nhật ký của em còn đủ', async () => {
      const [t, a, b] = [await teacher(), await student(), await student()];
      const c = await create(t);
      for (const s of [a, b]) {
        await join(s, c.code).expect(200);
        await joinedAgo(c.id, s, 60);
      }
      const entry = await log(a, ago(5));
      await call(t, 'get', `/${c.id}/students/${a.id}/log/${entry}`).expect(200);
      await call(a, 'delete', `/${c.id}/membership`).expect(204);
      await call(a, 'delete', `/${c.id}/membership`).expect(204);
      await call(t, 'delete', `/${c.id}/students/${b.id}`).expect(204);
      expect((await detail(t, c.id)).students).toEqual([]);
      await call(t, 'get', `/${c.id}/students/${a.id}/log`).expect(404);
      await call(t, 'get', `/${c.id}/students/${a.id}/log/${entry}`).expect(404);
      expect(await ownLog(a)).toHaveLength(1);
      expect((await mine(a)).joined).toEqual([]);
    });

    it('US-013/AC-02, BR-013.1: vào lại thì chỉ thấy từ lần vào sau', async () => {
      const [t, s] = [await teacher(), await student()];
      const c = await create(t);
      await join(s, c.code).expect(200);
      await joinedAgo(c.id, s, 60);
      await log(s, ago(30));
      await call(s, 'delete', `/${c.id}/membership`).expect(204);
      await log(s, ago(20));
      await join(s, c.code).expect(200);
      await joinedAgo(c.id, s, 10);
      const seen = await log(s, ago(5));
      const { body } = await call(t, 'get', `/${c.id}/students/${s.id}/log`).expect(200);
      expect(body.entries.map((e: { id: string }) => e.id)).toEqual([seen]);
    });
  });

  describe('Theo dõi lớp', () => {
    it('US-014/AC-01, AC-02: chỉ thấy và chỉ đếm mục làm từ lúc vào lớp', async () => {
      const [t, a, b] = [await teacher(), await student('Trần An'), await student('Lê Bình')];
      const c = await create(t);
      for (const s of [b, a]) {
        await join(s, c.code).expect(200);
        await joinedAgo(c.id, s, 60);
      }
      const old = await log(a, ago(61));
      for (let i = 0; i < 2; i++) await log(a, ago(100 + i));
      const last = ago(1);
      for (const at of [ago(50), ago(40), ago(30), last]) await log(a, at);
      expect((await detail(t, c.id)).students).toMatchObject([
        { displayName: 'Trần An', entries: 4, lastDoneAt: last.toISOString() }, { displayName: 'Lê Bình', entries: 0, lastDoneAt: null },
      ]);
      const { body } = await call(t, 'get', `/${c.id}/students/${a.id}/log`).expect(200);
      expect(body).toMatchObject({ next: null });
      expect(body.entries).toHaveLength(4);
      await call(t, 'get', `/${c.id}/students/${a.id}/log/${old}`).expect(404);
      expect(await ownLog(a)).toHaveLength(7);
    });

    it('CH-04, US-014/AC-04: lượt thi bắt đầu trước, nộp sau khi vào lớp thì thấy, kèm từng câu', async () => {
      const [t, s] = [await teacher(), await student()];
      const c = await create(t);
      await join(s, c.code).expect(200);
      await joinedAgo(c.id, s, 30);
      const id = randomUUID();
      const questions = [{ result: 'dung', answers: [{ text: 'A. 1', ok: true }] }, { result: 'chua-tra-loi', answers: [] }];
      await http().put(`/api/v1/log/${id}`).set('Cookie', s.cookie).send({
        account: s.id, kind: 'thi-thu', subject: 'toan-5', exam: 'de-1', revision: 'x', score: 1, maxScore: 4, essays: 3,
        startedAt: ago(40).toISOString(), doneAt: ago(10).toISOString(), questions,
      }).expect(204);
      expect((await call(t, 'get', `/${c.id}/students/${s.id}/log/${id}`).expect(200)).body).toMatchObject({ id, kind: 'thi-thu', questions });
      await call(t, 'delete', `/${c.id}/students/${s.id}/log/${id}`).expect(404);
    });

    it('US-014/AC-03, US-015/AC-03, BR-014.1: lớp của người khác thì như không tồn tại', async () => {
      const [t, other, s] = [await teacher(), await teacher(), await student()];
      const c = await create(t);
      await join(s, c.code).expect(200);
      const own = await create(other);
      await joinedAgo(c.id, s, 60);
      const entry = await log(s);
      const none = (await call(other, 'get', `/${randomUUID()}`).expect(404)).body;
      expect((await call(other, 'get', `/${c.id}`).expect(404)).body).toEqual(none);
      for (const id of [c.id, own.id]) {
        await call(other, 'get', `/${id}/students/${s.id}/log`).expect(404);
        await call(other, 'get', `/${id}/students/${s.id}/log/${entry}`).expect(404);
        await call(other, 'post', `/${id}/students/${s.id}/password`, {}).expect(404);
      }
      await call(other, 'delete', `/${c.id}/students/${s.id}`).expect(404);
      await call(s, 'get', `/${c.id}`).expect(403);
      await http().get(`/api/v1/classes/${c.id}`).expect(401);
      await call(t, 'get', '/khong-phai-ma').expect(400);
      expect((await detail(t, c.id)).students).toHaveLength(1);
    });

    it('SRS-16: nhật ký của học sinh cũng chia trang 50 mục', async () => {
      const [t, s] = [await teacher(), await student()];
      const c = await create(t);
      await join(s, c.code).expect(200);
      await joinedAgo(c.id, s, 60);
      await log(s, ago(90));
      for (let i = 0; i < 52; i++) await log(s, ago(1));
      const one = (await call(t, 'get', `/${c.id}/students/${s.id}/log`).expect(200)).body;
      const two = (await call(t, 'get', `/${c.id}/students/${s.id}/log?before=${one.next}`).expect(200)).body;
      expect([one.entries.length, two.entries.length, two.next]).toEqual([50, 2, null]);
    });
  });

  describe('Giáo viên đặt lại mật khẩu', () => {
    it('US-005/AC-01, AC-02: mật khẩu cũ và phiên cũ hết hiệu lực, gỡ khóa, giữ nhật ký, phải đặt mật khẩu mới', async () => {
      const [t, s] = [await teacher(), await student()];
      const c = await create(t);
      await join(s, c.code).expect(200);
      await log(s);
      const login = (password: string) => http().post('/api/v1/account/login').send({ username: s.username, password });
      for (let i = 0; i < 5; i++) await login('sai mật khẩu');
      await login(PASSWORD).expect(429);
      const res = await call(t, 'post', `/${c.id}/students/${s.id}/password`, {}).expect(200);
      expect(res.headers['cache-control']).toBe('no-store');
      await call(s, 'get', '').expect(401);
      await login(PASSWORD).expect(401);
      const back = await login(res.body.password).expect(200);
      expect(back.body.account.mustChangePassword).toBe(true);
      await http().get('/api/v1/classes').set('Cookie', cookieOf(back)).expect(403);
      const fresh = await http().post('/api/v1/account/password').set('Cookie', cookieOf(back)).send({ password: 'matkhau-moi' }).expect(200);
      expect(fresh.body.account.mustChangePassword).toBeUndefined();
      expect(await ownLog({ ...s, cookie: cookieOf(back) })).toHaveLength(1);
    });

    it('US-005/AC-03, AC-04: ngoài lớp hoặc tài khoản Google thì từ chối', async () => {
      const [t, out] = [await teacher(), await student()];
      const c = await create(t);
      await call(t, 'post', `/${c.id}/students/${out.id}/password`, {}).expect(404);
      await http().post('/api/v1/account/login').send({ username: out.username, password: PASSWORD }).expect(200);
      const [{ id }] = await db().query(`INSERT INTO accounts (display_name, google_id) VALUES ('Bạn D', $1) RETURNING id`, [`g-${process.pid}`]);
      await db().query('INSERT INTO class_members (class_id, account_id) VALUES ($1, $2)', [c.id, id]);
      expect((await detail(t, c.id)).students[0].username).toBeNull();
      await call(t, 'post', `/${c.id}/students/${id}/password`, {}).expect(403);
      expect((await db().query('SELECT password_hash FROM accounts WHERE id = $1', [id]))[0].password_hash).toBeNull();
    });
  });
});
