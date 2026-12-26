import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { validateEnv } from '../config/env.js';
import { baseDataSourceOptions } from './data-source-options.js';

try {
  process.loadEnvFile('.env');
} catch {
  // không có .env: dùng biến môi trường sẵn có
}

/** Dùng ngoài Nest: typeorm CLI, migrate, seed */
export default new DataSource(baseDataSourceOptions(validateEnv(process.env).DATABASE_URL));
