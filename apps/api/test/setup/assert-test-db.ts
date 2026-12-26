/** Refuses to let the e2e setup DROP SCHEMA on anything but a database whose name ends in `_test`. */
export function assertTestDatabaseUrl(url: string): void {
  let name = '';
  try {
    name = decodeURIComponent(new URL(url).pathname.replace(/^\//, ''));
  } catch {
    // fall through: unparsable URLs are refused below
  }
  if (!name.endsWith('_test')) {
    throw new Error(`Refusing to reset "${name || url}": TEST_DATABASE_URL must point at a database whose name ends in _test`);
  }
}
