import { mkdtempSync, chmodSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
export default async function () {
  process.env.DATABASE_URL = 'postgresql://zina:zina@localhost:5545/zina_test';
  const dir = path.join(mkdtempSync(path.join(tmpdir(), 'zina-')), 'pg'); chmodSync(path.dirname(dir), 0o755);
  process.env.PGDATA_DIR = dir;
  const pg = await (await import('../scripts/db')).startDb();
  await (await import('../scripts/migrate')).migrate();
  await (await import('../scripts/seed')).seed();
  await (await import('../src/lib/db')).db.$disconnect();
  return async () => { await pg.stop(); rmSync(path.dirname(dir), { recursive: true, force: true }); };
}
