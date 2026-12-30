import dataSource from '../database/data-source.js';
import { ACCOUNT_LIMITS } from '@simbook/types';
import { resetPassword } from './reset-password.js';

/** Lệnh cho người vận hành (BR-005.2): pnpm account:reset <tên đăng nhập>. Hãy chắc chắn đúng người trước khi đưa mật khẩu. */
const name = process.argv[2];
if (!name) {
  console.error('Cách dùng: pnpm account:reset <tên đăng nhập>');
  process.exit(1);
}
await dataSource.initialize();
try {
  const temp = await resetPassword(dataSource, name);
  if (temp) {
    console.log(`Mật khẩu tạm của "${name}": ${temp}`);
    console.log(`Chỉ hiện một lần, dùng được trong ${ACCOUNT_LIMITS.tempPasswordHours} giờ. Học sinh phải đặt mật khẩu mới khi đăng nhập.`);
  } else {
    console.error(`Không có tài khoản "${name}"`);
    process.exitCode = 1;
  }
} finally {
  await dataSource.destroy();
}
