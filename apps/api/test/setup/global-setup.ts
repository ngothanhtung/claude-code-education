import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { baseDataSourceOptions } from '../../src/database/data-source-options.js';
import { assertTestDatabaseUrl } from './assert-test-db.js';
import { TEST_DATABASE_URL } from './test-db-url.js';

export async function setup(): Promise<void> {
  assertTestDatabaseUrl(TEST_DATABASE_URL);
  const ds = new DataSource(baseDataSourceOptions(TEST_DATABASE_URL));
  await ds.initialize();
  await ds.query('DROP SCHEMA IF EXISTS public CASCADE');
  await ds.query('CREATE SCHEMA public');
  await ds.runMigrations({ transaction: 'each' });
  await ds.destroy();
}
