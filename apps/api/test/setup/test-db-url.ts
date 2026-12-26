/** CSDL riêng cho e2e; bị xóa trắng mỗi lần chạy nên không lấy từ .env của môi trường phát triển */
export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgres://simbook:simbook@localhost:5452/simbook_test';
