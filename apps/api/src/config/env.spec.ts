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
});
