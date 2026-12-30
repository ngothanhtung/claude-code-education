import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

/** Tham số theo khuyến nghị OWASP cho scrypt; ghi kèm mã băm nên đổi về sau vẫn kiểm được mật khẩu cũ */
const COST = { N: 2 ** 15, r: 8, p: 3 };

const derive = (password: string, salt: Buffer, { N, r, p }: typeof COST): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    scrypt(password, salt, 32, { N, r, p, maxmem: 256 * N * r }, (err, key) => (err ? reject(err) : resolve(key)));
  });

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt, COST);
  return ['scrypt', COST.N, COST.r, COST.p, salt.toString('base64'), key.toString('base64')].join('$');
}

/** Không có tài khoản (`stored` rỗng) vẫn tính băm, để thời gian trả lời không lộ tên nào có thật */
export async function checkPassword(password: string, stored: string | undefined): Promise<boolean> {
  if (!stored) {
    await derive(password, randomBytes(16), COST);
    return false;
  }
  const [, N, r, p, salt, key] = stored.split('$');
  const want = Buffer.from(key, 'base64');
  return timingSafeEqual(await derive(password, Buffer.from(salt, 'base64'), { N: Number(N), r: Number(r), p: Number(p) }), want);
}
