// prisma/migrations ichidagi SQL fayllarni tartib bilan, bir marta, tranzaksiyada qo‘llaydi.
import 'dotenv/config';
import { readdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import pg from 'pg';

export async function migrate(url = process.env.DATABASE_URL!) {
  const db = new pg.Client({ connectionString: url });
  await db.connect();
  try {
    await db.query('CREATE TABLE IF NOT EXISTS "_migrations"(name text primary key, checksum text not null, at timestamptz default now())');
    const done = new Map((await db.query('SELECT name, checksum FROM "_migrations"')).rows.map((r) => [r.name, r.checksum]));
    const dir = new URL('../prisma/migrations/', import.meta.url);
    for (const name of readdirSync(dir).sort()) {
      const sql = readFileSync(new URL(`${name}/migration.sql`, dir), 'utf8').replace(/\r\n/g, '\n');
      const sum = createHash('sha256').update(sql).digest('hex');
      if (done.has(name)) {
        if (done.get(name) !== sum) throw new Error(`Migratsiya ${name} qo‘llangandan keyin o‘zgartirilgan`);
        continue;
      }
      await db.query('BEGIN');
      try {
        await db.query(sql);
        await db.query('INSERT INTO "_migrations"(name, checksum) VALUES ($1,$2)', [name, sum]);
        await db.query('COMMIT');
        console.log('migratsiya:', name);
      } catch (e) { await db.query('ROLLBACK'); throw e; }
    }
  } finally { await db.end(); }
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await migrate();
