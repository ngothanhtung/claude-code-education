import type { NextConfig } from 'next';
import { redirects } from './src/lib/redirects';

const API = process.env.API_INTERNAL_URL ?? 'http://localhost:4000';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  redirects: async () => redirects(),
  /** Trình duyệt gọi API cùng nguồn; địa chỉ được chốt lúc build */
  rewrites: async () => [{ source: '/api/v1/:path*', destination: `${API}/api/v1/:path*` }],
};

export default nextConfig;
