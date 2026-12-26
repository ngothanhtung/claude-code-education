import { StandardSchemaValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';

/**
 * Cấu hình HTTP dùng chung cho main.ts và kiểm thử e2e. Không bật CORS: trình duyệt gọi /api/v1 qua rewrite của web
 * nên luôn cùng nguồn.
 */
export function configureApp(app: NestExpressApplication): void {
  app.use(helmet());
  // Bài thí nghiệm dài có thể vượt mức mặc định 100 KB
  app.useBodyParser('json', { limit: '512kb' });
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.enableShutdownHooks();
}
