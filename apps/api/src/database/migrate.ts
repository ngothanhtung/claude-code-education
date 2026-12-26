import dataSource from './data-source.js';

await dataSource.initialize();
const ran = await dataSource.runMigrations({ transaction: 'each' });
console.log(`Ran ${ran.length} migration(s)`);
await dataSource.destroy();
