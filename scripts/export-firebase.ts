/**
 * Ghi firebase.json cho Firebase Hosting: thư mục file tĩnh, bộ nhớ đệm và các đường dẫn cũ (lấy từ web, không sửa tay).
 *   pnpm firebase:config
 */
import { writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { join } from 'node:path';

// các module của web import nhau không ghi đuôi .ts
registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.\.?\//.test(specifier) && !/\.\w+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
const { redirects } = (await import('../apps/web/src/lib/redirects.ts')) as typeof import('../apps/web/src/lib/redirects.ts');

const cache = (source: string, value: string) => ({ source, headers: [{ key: 'Cache-Control', value }] });

const config = {
  hosting: {
    public: 'apps/web/out',
    ignore: ['**/.*'],
    cleanUrls: true,
    trailingSlash: false,
    headers: [
      // trang luôn hỏi lại bản mới, nếu không HTML cũ sẽ trỏ tới file JS đã bị thay sau mỗi lần triển khai
      cache('!/_next/static/**', 'no-cache'),
      cache('/_next/static/**', 'public, max-age=31536000, immutable'),
    ],
    redirects: redirects().map(({ source, destination, permanent }) => ({ source, destination, type: permanent ? 301 : 302 })),
  },
  emulators: { hosting: { port: 5010 }, ui: { enabled: false } },
};

writeFileSync(join(import.meta.dirname, '..', 'firebase.json'), `${JSON.stringify(config, null, 2)}\n`);
console.log(`Đã ghi firebase.json (${config.hosting.redirects.length} đường dẫn cũ)`);
