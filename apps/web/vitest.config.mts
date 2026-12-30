import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

/** Kiểm thử phần thuần của web (chấm bài, hàng chờ nhật ký); giao diện vẫn kiểm bằng cách mở trang */
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { environment: 'node', include: ['src/**/*.spec.ts'] },
});
