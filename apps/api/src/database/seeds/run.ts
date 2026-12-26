import dataSource from '../data-source.js';
import { seedCatalog } from './catalog.seed.js';

await dataSource.initialize();
try {
  console.log('Đã nạp danh mục:', await seedCatalog(dataSource));
} finally {
  await dataSource.destroy();
}
