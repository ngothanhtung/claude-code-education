import type { NextConfig } from 'next';
import { redirects } from './src/lib/redirects';

const API = process.env.API_INTERNAL_URL ?? 'http://localhost:4000';

/** `STATIC_EXPORT=1 next build` (pnpm build:static): xuất web thành file tĩnh trong out/ cho Firebase Hosting, không có API */
const isStatic = process.env.STATIC_EXPORT === '1';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(isStatic
    ? { output: 'export', env: { NEXT_PUBLIC_NO_API: '1' } }
    : {
        redirects: async () => redirects(),
        /** Trình duyệt gọi API cùng nguồn; địa chỉ được chốt lúc build */
        rewrites: async () => [{ source: '/api/v1/:path*', destination: `${API}/api/v1/:path*` }],
      }),
};

export default nextConfig;
