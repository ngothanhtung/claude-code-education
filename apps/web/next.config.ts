import type { NextConfig } from 'next';
import { LABS } from './src/lib/labs';
import { GRADES, LESSONS, classHref, lessonHref, simulationHref } from './src/lib/lessons';

const API = process.env.API_INTERNAL_URL ?? 'http://localhost:4000';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  /**
   * Đường dẫn cũ, giữ cho liên kết giáo viên đã lưu; nay theo mẫu /lop/<số>/<môn>/<bài>.
   * Các trang còn lại trong src/app/classes (không có trang đích riêng) tự chuyển hướng.
   */
  async redirects() {
    const moved = (source: string, destination: string) => ({ source, destination, permanent: true });
    return [
      { source: '/lop', destination: '/', permanent: false },
      ...LABS.map(({ slug }) => ({ source: `/phong-thi-nghiem/${slug}`, destination: '/phong-thi-nghiem', permanent: false })),
      ...LESSONS.flatMap(({ slug }) => [
        moved(`/${slug}`, lessonHref(slug)),
        moved(`/${slug}/mo-phong`, simulationHref(slug)),
      ]),
      // Chủ đề cũ của Toán 5, nay xếp theo mục lục SGK
      moved('/lop/5/toan/chu-de/do-luong', '/lop/5/toan'),
      // Các bài đã tách
      moved('/dong-nang-the-nang-co-nang', lessonHref('co-nang')),
      moved('/cong-va-cong-suat', lessonHref('cong-suat')),
      moved('/cong-suat-dien-dien-nang', lessonHref('cong-suat-dien')),
      moved('/kinh-lup-do-tieu-cu', lessonHref('kinh-lup')),
      moved('/lop/9/vat-ly/kinh-lup-do-tieu-cu', lessonHref('kinh-lup')),
      ...GRADES.flatMap(({ id, no }) => [
        moved(`/classes/${no}/subjects`, classHref(id)),
        moved(`/classes/${no}/subjects/:subject`, `${classHref(id)}/:subject`),
        moved(`/classes/${no}/subjects/:subject/topics/:topic`, `${classHref(id)}/:subject/chu-de/:topic`),
      ]),
    ];
  },
  /** Trình duyệt gọi API cùng nguồn; địa chỉ được chốt lúc build */
  async rewrites() {
    return [{ source: '/api/v1/:path*', destination: `${API}/api/v1/:path*` }];
  },
};

export default nextConfig;
