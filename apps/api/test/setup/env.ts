import { TEST_DATABASE_URL } from './test-db-url.js';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = TEST_DATABASE_URL;
// Không dùng khóa thật trong .env: Google trong kiểm thử là máy chủ giả
process.env.GOOGLE_CLIENT_ID = 'test-client';
process.env.GOOGLE_CLIENT_SECRET = 'test-secret';
process.env.WEB_ORIGIN = 'http://localhost:3000';
