import { randomUUID } from 'node:crypto';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { GOOGLE_ENDPOINTS } from '../src/account/google.js';
import { resetPassword } from '../src/account/reset-password.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/bootstrap.js';

const WEB = 'http://localhost:3000';
const CALLBACK = '/api/v1/account/google/callback';
let count = 0;

/** Google giả: đổi mã lấy ID token; `claims` và `status` do từng test đặt */
class FakeGoogle {
  claims: Record<string, unknown> = {};
  status = 200;
  requests: URLSearchParams[] = [];
  readonly server: Server = createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c)).on('end', () => {
      this.requests.push(new URLSearchParams(body));
      const part = (v: object) => Buffer.from(JSON.stringify(v)).toString('base64url');
      res.writeHead(this.status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(this.status === 200 ? { id_token: `${part({ alg: 'RS256' })}.${part(this.claims)}.ky` } : { error: 'invalid_grant' }));
    });
  });
}

describe('Đăng nhập bằng Google (e2e)', () => {
  let app: NestExpressApplication;
  const google = new FakeGoogle();
  beforeAll(async () => {
    await new Promise<void>((done) => google.server.listen(0, '127.0.0.1', done));
    const module = await Test.createTestingModule({ imports: [AppModule] }).overrideProvider(GOOGLE_ENDPOINTS).useValue({
      auth: 'https://accounts.google.com/o/oauth2/v2/auth', token: `http://127.0.0.1:${(google.server.address() as AddressInfo).port}/token`,
    }).compile();
    app = module.createNestApplication<NestExpressApplication>();
    configureApp(app);
    await app.init();
  });
  afterAll(async () => {
    await app?.close();
    google.server.close();
  });
  beforeEach(() => {
    google.status = 200;
    google.requests = [];
  });

  const http = () => request(app.getHttpServer());
  const cookies = (res: request.Response) => (res.headers['set-cookie'] as unknown as string[] | undefined) ?? [];
  const cookie = (res: request.Response, name: string) => cookies(res).find((c) => c.startsWith(`${name}=`) && !c.startsWith(`${name}=;`))?.split(';')[0];
  const accounts = async () => Number((await app.get(DataSource).query('SELECT count(*) FROM accounts'))[0].count);
  const person = (over: object = {}) => ({ sub: `1${process.pid}${++count}`, name: 'Minh Anh', ...over });

  /** Bấm "Đăng nhập bằng Google": đường dẫn sang Google và cookie của lần thử */
  async function start(ve?: string) {
    const res = await http().get('/api/v1/account/google').query(ve === undefined ? {} : { ve }).expect(302);
    return { res, url: new URL(res.headers.location), attempt: cookie(res, 'simbook_google')! };
  }
  /** Đi hết một lượt; `claims` thay từng phần của ID token */
  async function signIn(who: object, { ve, claims = {} }: { ve?: string; claims?: object } = {}) {
    const { url, attempt } = await start(ve);
    const now = Math.floor(Date.now() / 1000);
    google.claims = {
      iss: 'https://accounts.google.com', aud: url.searchParams.get('client_id'), nonce: url.searchParams.get('nonce'), iat: now, exp: now + 3600,
      email: 'a@example.com', picture: 'https://example.com/a.png', ...who, ...claims,
    };
    return http().get(CALLBACK).query({ code: 'ma', state: url.searchParams.get('state')! }).set('Cookie', attempt).expect(302);
  }
  const me = async (res: request.Response) => (await http().get('/api/v1/account').set('Cookie', cookie(res, 'simbook_session') ?? '').expect(200)).body.account;
  const failed = (res: request.Response, why = 'google') => {
    const to = new URL(res.headers.location);
    expect(to.origin + to.pathname).toBe(`${WEB}/dang-nhap`);
    expect(to.searchParams.get('loi')).toBe(why);
    expect(cookie(res, 'simbook_session')).toBeUndefined();
    return to;
  };

  it('US-003/AC-06, SRS-34: chỉ xin họ tên và email, luôn cho chọn tài khoản, có mã chống giả mạo', async () => {
    const { res, url } = await start('/lop/5');
    expect(url.origin + url.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth');
    const q = Object.fromEntries(url.searchParams);
    expect(q).toMatchObject({
      client_id: 'test-client', redirect_uri: `${WEB}${CALLBACK}`, response_type: 'code', prompt: 'select_account', code_challenge_method: 'S256',
    });
    expect(q.scope.split(' ').sort()).toEqual(['email', 'openid', 'profile']);
    expect(q.state.length).toBeGreaterThan(30);
    expect(res.headers.location).not.toContain('test-secret');
    expect(cookies(res)[0]).toMatch(/HttpOnly/);
    expect(cookies(res)[0]).toMatch(/SameSite=Lax/);
    expect(res.headers['cache-control']).toBe('no-store');
  });

  it('US-003/AC-01: lần đầu thì tạo tài khoản với họ tên từ Google, nhật ký trống, về trang đang mở', async () => {
    const res = await signIn(person(), { ve: '/lop/5/toan/on-tap/de-1?x=1' });
    expect(res.headers.location).toBe(`${WEB}/lop/5/toan/on-tap/de-1?x=1`);
    expect(await me(res)).toEqual({ id: expect.any(String), displayName: 'Minh Anh' });
    const log = await http().get('/api/v1/log').set('Cookie', cookie(res, 'simbook_session')!).expect(200);
    expect(log.body.entries).toEqual([]);
    expect(Object.fromEntries(google.requests[0])).toMatchObject({
      code: 'ma', client_id: 'test-client', client_secret: 'test-secret', redirect_uri: `${WEB}${CALLBACK}`, grant_type: 'authorization_code', code_verifier: expect.any(String),
    });
  });

  it('US-003/AC-02, BR-003.1: lần sau, kể cả đổi tên ở Google, vẫn vào tài khoản cũ', async () => {
    const who = person();
    const first = await me(await signIn(who));
    const before = await accounts();
    expect(await me(await signIn({ ...who, name: 'Tên khác', email: 'moi@example.com' }))).toEqual(first);
    expect(await accounts()).toBe(before);
  });

  it('BR-003.1: hai lần đăng nhập đầu tiên cùng lúc chỉ tạo một tài khoản', async () => {
    const who = person();
    const tries = await Promise.all([start(), start(), start()]);
    const before = await accounts();
    // cùng một nonce cho cả ba để Google giả trả lời được song song
    const { url, attempt } = tries[0];
    const now = Math.floor(Date.now() / 1000);
    google.claims = { iss: 'https://accounts.google.com', aud: 'test-client', nonce: url.searchParams.get('nonce'), exp: now + 3600, ...who };
    const all = await Promise.all(tries.map(() => http().get(CALLBACK).query({ code: 'ma', state: url.searchParams.get('state')! }).set('Cookie', attempt)));
    expect(new Set(await Promise.all(all.map(async (r) => (await me(r)).id))).size).toBe(1);
    expect(await accounts()).toBe(before + 1);
  });

  it('US-003/AC-03: hủy ở trang Google thì trở lại, chưa đăng nhập, không tạo tài khoản', async () => {
    const before = await accounts();
    const { url, attempt } = await start('/lop/5');
    const res = await http().get(CALLBACK).query({ error: 'access_denied', state: url.searchParams.get('state')! }).set('Cookie', attempt).expect(302);
    expect(failed(res, 'huy').searchParams.get('ve')).toBe('/lop/5');
    expect(await accounts()).toBe(before);
    expect(google.requests).toHaveLength(0);
  });

  it('US-003/AC-04: Google từ chối thì báo lỗi, không tạo tài khoản', async () => {
    const before = await accounts();
    google.status = 400;
    expect(failed(await signIn(person(), { ve: '/lop/9' })).searchParams.get('ve')).toBe('/lop/9');
    expect(await accounts()).toBe(before);
  });

  it('SRS-35: ID token không dành cho SimBook, sai nơi cấp, hết hạn, sai nonce hoặc thiếu mã người dùng thì từ chối', async () => {
    const before = await accounts();
    for (const claims of [{ aud: 'ung-dung-khac' }, { iss: 'https://example.com' }, { exp: 1 }, { nonce: 'cu' }, { sub: '' }, { sub: undefined }]) {
      failed(await signIn(person(), { claims }));
    }
    expect(await accounts()).toBe(before);
  });

  it('SRS-34: thiếu cookie, sai state hoặc thiếu mã thì từ chối mà không hỏi Google', async () => {
    const { url, attempt } = await start();
    const state = url.searchParams.get('state')!;
    failed(await http().get(CALLBACK).query({ code: 'ma', state }).expect(302));
    failed(await http().get(CALLBACK).query({ code: 'ma', state: 'gia' }).set('Cookie', attempt).expect(302));
    failed(await http().get(CALLBACK).query({ state }).set('Cookie', attempt).expect(302));
    failed(await http().get(CALLBACK).query({ code: 'ma', state }).set('Cookie', 'simbook_google=hong').expect(302));
    failed(await http().get(`${CALLBACK}?code=a&code=b&state=${state}&state=x`).set('Cookie', attempt).expect(302));
    expect(google.requests).toHaveLength(0);
  });

  it('SRS-36: chỉ quay lại trang của SimBook', async () => {
    for (const ve of ['https://example.com/x', '//example.com', '/.//example.com', '\\\\example.com', 'javascript:alert(1)', `/${'a'.repeat(3000)}`]) {
      const to = new URL((await signIn(person(), { ve })).headers.location);
      expect(to.origin).toBe(WEB);
    }
    expect((await signIn(person())).headers.location).toBe(`${WEB}/`);
  });

  it('US-003/AC-05, BR-003.2: tách khỏi tài khoản tên đăng nhập; không đặt lại được mật khẩu', async () => {
    const username = `gg${process.pid}`;
    const { body } = await http().post('/api/v1/account/register').send({ displayName: 'Minh Anh', username, password: '12345678' }).expect(201);
    const other = await me(await signIn(person({ email: `${username}@gmail.com` })));
    expect(other.id).not.toBe(body.account.id);
    await http().post('/api/v1/account/login').send({ username, password: '12345678' }).expect(200);
    expect(await resetPassword(app.get(DataSource), 'a@example.com')).toBeNull();
  });

  it('SRS-37: họ tên quá dài được cắt, thiếu họ tên vẫn vào được', async () => {
    expect((await me(await signIn(person({ name: ` ${'ă'.repeat(100)}` })))).displayName).toBe('ă'.repeat(80));
    expect((await me(await signIn(person({ name: undefined })))).displayName).toBe('Học sinh');
  });

  it('SRS-37: cơ sở dữ liệu không giữ email, ảnh hay mã của Google', async () => {
    await signIn(person({ email: `rieng-${randomUUID()}@example.com` }));
    const dump = JSON.stringify(await app.get(DataSource).query('SELECT * FROM accounts'));
    expect(dump).not.toContain('@example.com');
    expect(dump).not.toContain('a.png');
  });

  it('cơ sở dữ liệu từ chối tài khoản không có cách đăng nhập, hoặc có cả hai', async () => {
    const add = (cols: string, vals: string) => app.get(DataSource).query(`INSERT INTO accounts (display_name${cols}) VALUES ('A'${vals})`);
    await expect(add('', '')).rejects.toThrow(/accounts_sign_in/);
    await expect(add(', username', `, 'thieu.mk'`)).rejects.toThrow(/accounts_sign_in/);
    await expect(add(', username, password_hash, google_id', `, 'ca.hai', 'x', '1'`)).rejects.toThrow(/accounts_sign_in/);
  });

  it('SRS-38: trang đăng nhập hỏi được có dùng Google không', async () => {
    expect((await http().get('/api/v1/account/options').expect(200)).body).toEqual({ google: true });
  });
});
