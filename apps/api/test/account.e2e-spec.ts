import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { resetPassword } from '../src/account/reset-password.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/bootstrap.js';

const PASSWORD = 'mật khẩu 1';
let count = 0;
const person = (over: object = {}) => ({ displayName: 'Minh Anh', username: `hs${++count}.${process.pid}`, password: PASSWORD, ...over });

describe('Tài khoản (e2e)', () => {
  let app: NestExpressApplication;
  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication<NestExpressApplication>();
    configureApp(app);
    await app.init();
  });
  afterAll(() => app?.close());

  const http = () => request(app.getHttpServer());
  const register = (body: object) => http().post('/api/v1/account/register').send(body);
  const login = (username: string, password = PASSWORD) => http().post('/api/v1/account/login').send({ username, password });
  const cookieOf = (res: request.Response) => (res.headers['set-cookie'] as unknown as string[])[0].split(';')[0];
  const me = async (cookie: string) => (await http().get('/api/v1/account').set('Cookie', cookie).expect(200)).body.account;

  it('US-001/AC-01: đăng ký xong là đã đăng nhập', async () => {
    const res = await register(person()).expect(201);
    expect(res.body).toEqual({ account: { id: expect.any(String), displayName: 'Minh Anh' } });
    const raw = (res.headers['set-cookie'] as unknown as string[])[0];
    expect(raw).toMatch(/HttpOnly/);
    expect(raw).toMatch(/SameSite=Lax/);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(await me(cookieOf(res))).toEqual(res.body.account);
  });

  it('US-001/AC-02: tên trùng, kể cả khác hoa thường hoặc đăng ký cùng lúc, chỉ một tài khoản', async () => {
    const p = person();
    await register(p).expect(201);
    const res = await register({ ...p, username: p.username.toUpperCase() }).expect(409);
    expect(res.headers['set-cookie']).toBeUndefined();
    const q = person();
    const codes = (await Promise.all([register(q), register(q), register(q)])).map((r) => r.status).sort();
    expect(codes).toEqual([201, 409, 409]);
  });

  it('US-001/AC-03, AC-05: mật khẩu 7 ký tự bị từ chối, 8 ký tự được nhận', async () => {
    const p = person({ password: '1234567' });
    await register(p).expect(400);
    await login(p.username, '1234567').expect(401);
    await register({ ...p, password: '12345678' }).expect(201);
  });

  it('SRS-01, SRS-03: họ tên trống, tên đăng nhập sai dạng bị từ chối', async () => {
    await register(person({ displayName: '   ' })).expect(400);
    for (const username of ['ab', 'a'.repeat(31), 'minh anh', 'minhánh']) await register(person({ username })).expect(400);
  });

  it('US-002/AC-01, AC-05: đăng nhập đúng, tên viết hoa vẫn vào đúng tài khoản', async () => {
    const p = person();
    const { body } = await register(p).expect(201);
    const res = await login(p.username.toUpperCase()).expect(200);
    expect(res.body).toEqual(body);
    expect(await me(cookieOf(res))).toEqual(body.account);
  });

  it('SRS-02: cùng mật khẩu gõ bằng hai kiểu mã hóa tiếng Việt vẫn đăng nhập được', async () => {
    const p = person({ password: PASSWORD.normalize('NFD') });
    await register(p).expect(201);
    await login(p.username, PASSWORD.normalize('NFC')).expect(200);
  });

  it('US-002/AC-02: sai tên và sai mật khẩu nhận cùng một trả lời', async () => {
    const p = person();
    await register(p).expect(201);
    const a = await login(p.username, 'sai mật khẩu').expect(401);
    const b = await login('khong-co-ai', 'sai mật khẩu').expect(401);
    expect(a.body).toEqual(b.body);
    expect(a.headers['set-cookie']).toBeUndefined();
  });

  it('SRS-06, SRS-07: cơ sở dữ liệu không chứa mật khẩu hay mã phiên', async () => {
    const res = await register(person()).expect(201);
    const token = cookieOf(res).split('=')[1];
    const db = app.get(DataSource);
    const dump = JSON.stringify([await db.query('SELECT * FROM accounts'), await db.query('SELECT * FROM sessions')]);
    expect(dump).not.toContain(PASSWORD);
    expect(dump).not.toContain(token);
  });

  it('SRS-07: phiên hết hạn khi quá 30 ngày không hoạt động, hoạt động thì được gia hạn', async () => {
    const p = person();
    const cookie = cookieOf(await register(p).expect(201));
    const { id } = await me(cookie);
    const age = (days: number) => app.get(DataSource).query(`UPDATE sessions SET last_seen_at = now() - $1 * interval '1 day' WHERE account_id = $2`, [days, id]);
    await age(29.9);
    expect(await me(cookie)).toMatchObject({ id });
    const [row] = await app.get(DataSource).query('SELECT now() - last_seen_at < interval \'1 minute\' AS fresh FROM sessions WHERE account_id = $1', [id]);
    expect(row.fresh).toBe(true);
    await age(30.1);
    expect(await me(cookie)).toBeNull();
  });

  it('SRS-08: đăng xuất hủy phiên ở máy chủ, không ảnh hưởng máy khác', async () => {
    const p = person();
    const one = cookieOf(await register(p).expect(201));
    const two = cookieOf(await login(p.username).expect(200));
    await http().post('/api/v1/account/logout').set('Cookie', one).send({}).expect(204);
    expect(await me(one)).toBeNull();
    expect(await me(two)).not.toBeNull();
    await http().post('/api/v1/account/logout').send({}).expect(204);
  });

  it('SRS-09: không nhận biểu mẫu từ trang khác', async () => {
    const p = person();
    await register(p).expect(201);
    await http().post('/api/v1/account/login').type('form').send({ username: p.username, password: PASSWORD }).expect(415);
  });

  const lockOf = (username: string) => app.get(DataSource)
    .query("UPDATE login_attempts SET locked_until = now() - interval '1 second' WHERE name_hash = encode(sha256($1::bytea), 'hex')", [username]);

  it('US-002/AC-03, SRS-17, SRS-19: sai 5 lần thì khóa, mật khẩu đúng cũng bị từ chối, phiên đang mở không đổi', async () => {
    const [p, other] = [person(), person()];
    const cookie = cookieOf(await register(p).expect(201));
    await register(other).expect(201);
    for (let i = 0; i < 4; i++) await login(p.username, 'sai').expect(401);
    const fifth = await login(p.username, 'sai').expect(429);
    expect(Number(fifth.headers['retry-after'])).toBeGreaterThan(890);
    expect(Number(fifth.headers['retry-after'])).toBeLessThanOrEqual(900);
    await login(p.username.toUpperCase()).expect(429);
    await login(other.username).expect(200);
    expect(await me(cookie)).not.toBeNull();
  });

  it('CH-05: tên không tồn tại nhận đúng các trả lời như tên có thật', async () => {
    const p = person();
    await register(p).expect(201);
    const run = async (name: string) => {
      const out = [];
      for (let i = 0; i < 6; i++) {
        const r = await login(name, 'sai');
        out.push([r.status, r.body]);
      }
      return out;
    };
    expect(await run(`ma.${process.pid}`)).toEqual(await run(p.username));
  });

  it('US-002/AC-04, SRS-17: hết khóa thì đăng nhập được, và đếm lại từ đầu', async () => {
    const p = person();
    await register(p).expect(201);
    for (let i = 0; i < 5; i++) await login(p.username, 'sai');
    await lockOf(p.username);
    await login(p.username, 'sai').expect(401);
    await login(p.username).expect(200);
  });

  it('US-002/AC-06: đăng nhập đúng thì các lần sai trước không còn tính', async () => {
    const p = person();
    await register(p).expect(201);
    for (let round = 0; round < 2; round++) {
      for (let i = 0; i < 4; i++) await login(p.username, 'sai').expect(401);
      await login(p.username).expect(200);
    }
  });

  it('SRS-18: gửi nhiều lần thử cùng lúc không vượt được giới hạn', async () => {
    const p = person();
    await register(p).expect(201);
    const codes = (await Promise.all(Array.from({ length: 15 }, () => login(p.username, 'sai')))).map((r) => r.status);
    expect(codes.filter((c) => c === 401)).toHaveLength(4);
    expect(codes.filter((c) => c === 429)).toHaveLength(11);
  });

  const setPassword = (cookie: string, password: string) => http().post('/api/v1/account/password').set('Cookie', cookie).send({ password });

  it('SRS-20, SRS-21: đặt lại mật khẩu, rồi phải đặt mật khẩu mới trước khi dùng tiếp', async () => {
    const p = person();
    const old = cookieOf(await register(p).expect(201));
    for (let i = 0; i < 5; i++) await login(p.username, 'sai');
    const temp = (await resetPassword(app.get(DataSource), p.username.toUpperCase()))!;
    expect(await me(old)).toBeNull();
    await login(p.username).expect(401);
    const res = await login(p.username, temp).expect(200);
    expect(res.body.account).toMatchObject({ mustChangePassword: true });
    const cookie = cookieOf(res);
    const second = cookieOf(await login(p.username, temp).expect(200));
    await http().get('/api/v1/log').set('Cookie', cookie).expect(403);
    await setPassword(cookie, '1234567').expect(400);
    await setPassword(cookie, temp).expect(400);
    const done = await setPassword(cookie, 'mật khẩu mới').expect(200);
    expect(done.body.account).not.toHaveProperty('mustChangePassword');
    await http().get('/api/v1/log').set('Cookie', cookie).expect(200);
    expect(await me(second)).toBeNull();
    await login(p.username, temp).expect(401);
    await login(p.username, 'mật khẩu mới').expect(200);
  });

  it('SRS-22: mật khẩu tạm quá 24 giờ thì bị từ chối, chưa quá thì dùng được', async () => {
    const p = person();
    await register(p).expect(201);
    const temp = (await resetPassword(app.get(DataSource), p.username))!;
    const left = (interval: string) => app.get(DataSource).query('UPDATE accounts SET temp_password_until = now() + $1::interval WHERE username = $2', [interval, p.username]);
    const [row] = await app.get(DataSource).query("SELECT temp_password_until - now() BETWEEN interval '23:59' AND interval '24:00' AS ok FROM accounts WHERE username = $1", [p.username]);
    expect(row.ok).toBe(true);
    await left('1 minute');
    await login(p.username, temp).expect(200);
    await left('-1 second');
    await login(p.username, temp).expect(403);
    await login(p.username, 'sai').expect(401);
  });

  it('SRS-20, SRS-21: tên không có thì không đặt lại; không dùng mật khẩu tạm thì không đổi được', async () => {
    expect(await resetPassword(app.get(DataSource), 'khong-co-ai')).toBeNull();
    const cookie = cookieOf(await register(person()).expect(201));
    await setPassword(cookie, 'mật khẩu khác').expect(403);
    await setPassword('', 'mật khẩu khác').expect(401);
  });

  it('cookie hỏng hoặc lạ thì là khách', async () => {
    expect(await me('')).toBeNull();
    expect(await me("simbook_session=' OR 1=1")).toBeNull();
    expect(await me(`simbook_session=${'a'.repeat(43)}`)).toBeNull();
  });
});
