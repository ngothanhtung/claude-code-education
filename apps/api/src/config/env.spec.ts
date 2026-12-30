import { validateEnv } from './env.js';

const DATABASE_URL = 'postgres://u:p@localhost:5432/db';

describe('validateEnv', () => {
  it('dùng cổng mặc định và đổi PORT thành số', () => {
    expect(validateEnv({ DATABASE_URL }).PORT).toBe(4000);
    expect(validateEnv({ DATABASE_URL, PORT: '4100' }).PORT).toBe(4100);
  });

  it('báo lỗi khi thiếu DATABASE_URL, sai giao thức hoặc sai PORT', () => {
    expect(() => validateEnv({})).toThrow('DATABASE_URL');
    expect(() => validateEnv({ DATABASE_URL: 'mysql://localhost/db' })).toThrow('DATABASE_URL');
    expect(() => validateEnv({ DATABASE_URL, PORT: 'abc' })).toThrow('PORT');
  });

  it('SRS-38: khóa Google có đủ cả hai hoặc để trống cả hai', () => {
    expect(validateEnv({ DATABASE_URL }).GOOGLE_CLIENT_ID).toBeUndefined();
    expect(validateEnv({ DATABASE_URL, GOOGLE_CLIENT_ID: '', GOOGLE_CLIENT_SECRET: '' }).GOOGLE_CLIENT_ID).toBeUndefined();
    expect(validateEnv({ DATABASE_URL, GOOGLE_CLIENT_ID: 'a', GOOGLE_CLIENT_SECRET: 'b' })).toMatchObject({ GOOGLE_CLIENT_ID: 'a', WEB_ORIGIN: 'http://localhost:3000' });
    expect(() => validateEnv({ DATABASE_URL, GOOGLE_CLIENT_ID: 'a' })).toThrow('GOOGLE_CLIENT_SECRET');
    expect(() => validateEnv({ DATABASE_URL, GOOGLE_CLIENT_SECRET: 'b' })).toThrow('GOOGLE_CLIENT_ID');
  });

  it('WEB_ORIGIN bỏ phần đường dẫn thừa, từ chối địa chỉ sai', () => {
    expect(validateEnv({ DATABASE_URL, WEB_ORIGIN: 'https://simbook.example/' }).WEB_ORIGIN).toBe('https://simbook.example');
    expect(() => validateEnv({ DATABASE_URL, WEB_ORIGIN: 'simbook.example' })).toThrow('WEB_ORIGIN');
  });
});
