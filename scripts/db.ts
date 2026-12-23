// Lokal PostgreSQL: Docker shart emas. "start" jarayoni ochiq turadi, Ctrl+C bilan to‘xtaydi.
import 'dotenv/config';
import EmbeddedPostgres from 'embedded-postgres';
import pgLib from 'pg';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { resolve } from 'node:path';

const listen = (port: number) => new Promise<number>((ok, no) => {
  const s = createServer().once('error', no);
  s.listen(port, '127.0.0.1', () => { const p = (s.address() as { port: number }).port; s.close(() => ok(p)); });
});

// Windows ba’zi portlarni o‘zi uchun band qiladi: unda bo‘sh port topib, .env ga yozamiz
async function freePort(url: URL) {
  try { await listen(Number(url.port || 5432)); return; } catch { /* band */ }
  const old = process.env.DATABASE_URL!;
  url.port = String(await listen(0));
  process.env.DATABASE_URL = url.toString();
  if (existsSync('.env')) writeFileSync('.env', readFileSync('.env', 'utf8').replace(old, url.toString()));
  console.log(`Baza porti band edi, yangisi: ${url.port} (.env yangilandi)`);
}

// pg_ctl Administrator huquqini o‘zi pasaytiradi; postgres.exe to‘g‘ridan-to‘g‘ri chaqirilsa, Administrator ostida ishlamaydi
async function viaPgCtl(dir: string, port: string) {
  const name = `@embedded-postgres/${process.platform === 'win32' ? 'windows' : process.platform}-${process.arch}`;
  const { pg_ctl } = (await import(name)) as { pg_ctl: string };
  const log = resolve(dir, 'server.log');
  const run = (args: string[]) => new Promise<number>((ok, no) => {
    spawn(pg_ctl, [...args, '-D', dir], { stdio: 'ignore', env: { ...process.env, LC_MESSAGES: 'C' } }).once('error', no).once('exit', (c) => ok(c ?? 1));
  });
  rmSync(log, { force: true });
  const code = await run(['start', '-w', '-t', '90', '-l', log, '-o', `-p ${port}`]);
  if (code !== 0) throw new Error(existsSync(log) ? readFileSync(log, 'utf8').trim().slice(-1500) : `pg_ctl kodi ${code}, jurnal yo‘q`);
  return { stop: async () => { await run(['stop', '-w', '-m', 'fast']); } };
}

export async function startDb(): Promise<{ stop: () => Promise<void> }> {
  const url = new URL(process.env.DATABASE_URL!);
  await freePort(url);
  const port = url.port || '5432';
  const dir = resolve(process.env.PGDATA_DIR ?? '.pgdata');
  const tail: string[] = [];
  const pg = new EmbeddedPostgres({
    databaseDir: dir, user: url.username, password: url.password, port: Number(port),
    persistent: true, createPostgresUser: process.platform === 'linux' && process.getuid?.() === 0,
    initdbFlags: ['--encoding=UTF8', '--locale=C'], onLog: (m) => { tail.push(String(m)); if (tail.length > 20) tail.shift(); }, onError: (e) => { if (e) console.error(String(e)); },
  });
  if (!existsSync(resolve(dir, 'PG_VERSION'))) await pg.initialise();
  let handle: { stop: () => Promise<void> } = pg;
  try {
    if (process.platform === 'win32' || process.env.DB_PGCTL === '1') handle = await viaPgCtl(dir, port);
    else await pg.start();
  } catch (e) {
    throw new Error(`Lokal PostgreSQL ishga tushmadi. Papka: ${dir}, port: ${port}\nPostgreSQL jurnali:\n${e instanceof Error ? e.message : tail.join('') || 'bo‘sh'}`);
  }
  // Oldingi urinish yarim yo‘lda to‘xtagan bo‘lsa, papka bor, lekin baza yaratilmagan bo‘ladi
  try {
    const admin = new URL(url); admin.pathname = '/postgres';
    const c = new pgLib.Client({ connectionString: admin.toString() });
    await c.connect();
    const name = url.pathname.slice(1);
    if (!(await c.query('select 1 from pg_database where datname = $1', [name])).rowCount) await c.query(`CREATE DATABASE ${c.escapeIdentifier(name)}`);
    await c.end();
  } catch (e) { await handle.stop(); throw e; }
  return handle;
}
