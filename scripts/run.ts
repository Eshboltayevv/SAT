// npm run dev | npm start | npm run setup: bazani tekshiradi, kerak bo‘lsa lokal Postgresni ko‘taradi, migratsiya va seed qiladi.
import 'dotenv/config';
import { existsSync, copyFileSync } from 'node:fs';
import { connect } from 'node:net';
import { spawn } from 'node:child_process';
if (!existsSync('.env')) { copyFileSync('.env.example', '.env'); (await import('dotenv')).config(); console.log('.env yaratildi'); }
const mode = process.argv[2] ?? 'dev';
if (mode === 'dev') process.env.DEMO_LOGIN ??= '1';
// GitHub Codespaces: brauzerdagi manzil proksi orqali keladi
if (process.env.CODESPACE_NAME) { process.env.PUBLIC_HOST ??= `${process.env.CODESPACE_NAME}-${process.env.PORT ?? '3000'}.${process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN ?? 'app.github.dev'}`; process.env.DEMO_LOGIN ??= '1'; }
const url = new URL(process.env.DATABASE_URL!);
const alive = await new Promise<boolean>((ok) => { const s = connect(Number(url.port || 5432), url.hostname); s.once('connect', () => { s.destroy(); ok(true); }).once('error', () => ok(false)); });
let stop = async () => {};
if (!alive) {
  if (!['localhost', '127.0.0.1'].includes(url.hostname)) throw new Error(`Bazaga ulanib bo‘lmadi: ${url.host}`);
  console.log("Lokal PostgreSQL ishga tushmoqda (birinchi marta bir daqiqagacha)...");
  const pg = await (await import('./db')).startDb();
  stop = async () => { await pg.stop(); };
}
await (await import('./migrate')).migrate();
await (await import('./seed')).seed();
await (await import('../src/lib/db')).db.$disconnect();
if (mode === 'setup') { await stop(); console.log("Tayyor. Endi: npm run dev"); process.exit(0); }
if (mode === 'db') { console.log('Baza ishlayapti:', url.host, "(Ctrl+C to‘xtatadi)"); }
const bin = 'node_modules/next/dist/bin/next';
const child = mode === 'db' ? null : spawn(process.execPath, [bin, mode, '-p', process.env.PORT ?? '3000'], { stdio: 'inherit', env: { ...process.env, NODE_ENV: mode === 'start' ? 'production' : 'development' } });
let closing = false;
const end = async (code = 0) => { if (closing) return; closing = true; child?.kill(); await stop(); process.exit(code); };
child?.on('exit', (c) => end(c ?? 0));
process.on('SIGINT', () => end()); process.on('SIGTERM', () => end());
if (!child) setInterval(() => {}, 1e9);
