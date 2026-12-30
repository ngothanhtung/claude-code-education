import { describe, expect, it } from 'vitest';
import { backTo } from './back-to';

const at = 'http://localhost:3000';
describe('Trang quay lại sau khi đăng nhập', () => {
  it('giữ đường dẫn của SimBook', () => {
    expect(backTo('/nhat-ky?muc=1', at)).toBe('/nhat-ky?muc=1');
    expect(backTo(null, at)).toBe('/');
  });
  it('SRS-36: địa chỉ lạ thì về trang chủ', () => {
    for (const ve of ['https://example.com', '//example.com', '/.//example.com', '\\\\example.com', 'javascript:alert(1)', 'http://[']) expect(backTo(ve, at)).toBe('/');
  });
});
