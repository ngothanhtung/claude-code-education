import dataSource from '../database/data-source.js';
import { setTeacher } from './teacher.js';

/** Lệnh cho người vận hành (GĐ-01), sau khi đã xác minh đúng là giáo viên */
const [who, flag] = process.argv.slice(2);
if (!who || (flag && flag !== '--thu-hoi')) {
  console.error('Cách dùng: pnpm account:teacher <tên đăng nhập hoặc mã tài khoản> [--thu-hoi]');
  process.exit(1);
}
await dataSource.initialize();
try {
  const done = await setTeacher(dataSource, who, !flag);
  if (done === 'xong') console.log(flag ? `Đã thu hồi quyền giáo viên của "${who}"` : `"${who}" đã có quyền giáo viên`);
  else {
    console.error(done === 'khong-co' ? `Không có tài khoản "${who}"` : `"${who}" đang ở trong một lớp như học sinh, cần rời lớp trước`);
    process.exitCode = 1;
  }
} finally {
  await dataSource.destroy();
}
