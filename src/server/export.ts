// PDF va XLSX: ma’lumot ish yaratilganda muzlaydi, /chop sahifasi chizadi, brauzer dvigateli PDF qiladi.
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { db } from '../lib/db';
import { DAY } from '../lib/domain';
import { now, rng, shuffle } from '../lib/srs';
import { can, noExam } from './access';
import { bookOf, canRead } from './books';
import { explained, type Explained } from './content';
import { groupReport } from './groups';
import { qItem, qpool, relabelExplained, revealed, type Filter, type Item } from './tests';
import { listCards, type Scope } from './vocab';
import { ApiError, bad, forbidden, notFound } from './http';

const DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), 'storage', 'exports');
export type Meta = { group?: string; date?: string; lang: 'EN' | 'UZ' | 'BOTH'; workspace: boolean; sheet: boolean };
export type VariantData = { meta: Meta; variants: { code: string; qs: Explained[] }[] };
export type Part = 'student' | 'key' | 'solutions' | 'doc' | 'xlsx';
export type Job = { kind: string; title: string; data: unknown; parts: Part[] };
// Chizish sahifasini faqat egasi yoki shu serverning o‘z brauzeri ocha oladi
export const chopSecret = () => ((globalThis as unknown as { __chop?: string }).__chop ??= randomBytes(24).toString('hex'));
async function create(userId: string, j: Job) {
  const token = randomBytes(24).toString('base64url');
  const e = await db.exportJob.create({ data: { userId, kind: j.kind, title: j.title, data: j.data as object, parts: j.parts, token, expiresAt: new Date(now().getTime() + DAY) } });
  void run(e.id);
  return { token };
}
export async function run(id: string) {
  const j = await db.exportJob.update({ where: { id }, data: { status: 'RUNNING', error: null } }), dir = path.join(DIR, j.id);
  try {
    await mkdir(dir, { recursive: true });
    const parts = j.parts as Part[];
    if (parts.includes('xlsx')) await writeFile(path.join(dir, 'xlsx.xlsx'), await xlsx(j.data as unknown as Awaited<ReturnType<typeof groupReport>>));
    const pdfs = parts.filter((p) => p !== 'xlsx');
    if (pdfs.length) {
      const { launch } = await import('./browser'), browser = await launch();
      try {
        const page = await browser.newPage({ extraHTTPHeaders: { 'x-chop': chopSecret() } });
        for (const p of pdfs) {
          const res = await page.goto(`http://127.0.0.1:${process.env.PORT ?? 3000}/chop/${j.token}?part=${p}`, { waitUntil: 'networkidle', timeout: 60000 });
          if (!res?.ok() || !(await page.locator('[data-chop]').count())) throw new Error(`Sahifa tayyor bo‘lmadi (${res?.status()})`);
          await page.evaluate(() => document.fonts.ready.then(() => true));
          const pages = (j.data as { pages?: string }).pages;
          await page.pdf({ path: path.join(dir, `${p}.pdf`), format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: `<div style="font:8pt sans-serif;color:#4a6078;width:100%;padding:0 14mm;display:flex;justify-content:space-between"><span>Zina Prep</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`, ...(pages ? { pageRanges: pages } : {}) });
        }
      } finally { await browser.close(); }
    }
    await db.exportJob.update({ where: { id }, data: { status: 'DONE' } });
  } catch (e) { console.error('eksport:', (e as Error).message); await db.exportJob.update({ where: { id }, data: { status: 'FAILED', error: (e as Error).message.includes('Brauzer') ? (e as Error).message : 'PDF tayyorlanmadi. Qayta urinib ko‘ring' } }).catch(() => {}); }
}
// Har so‘rovda: egasi, muddat va huquq qayta tekshiriladi
export async function jobOf(userId: string, token: string) {
  const j = await db.exportJob.findUnique({ where: { token } });
  if (!j || j.userId !== userId) throw notFound();
  if (j.expiresAt < now()) throw new ApiError(410, 'EXPIRED', 'Havola muddati tugagan. Hujjatni qayta yarating');
  return j;
}
export async function jobFile(userId: string, token: string, part: string) {
  await noExam(userId);
  const j = await jobOf(userId, token);
  if (j.kind === 'book' && !(await canRead(userId, (j.data as { bookId: string }).bookId))) throw forbidden('Kitob PDF huquqi tugagan', 'PAYWALL');
  if (j.status !== 'DONE' || !(j.parts as string[]).includes(part)) throw notFound();
  return { buf: await readFile(path.join(DIR, j.id, `${part}.${part === 'xlsx' ? 'xlsx' : 'pdf'}`)), name: `zina-${j.kind}-${part}.${part === 'xlsx' ? 'xlsx' : 'pdf'}`, type: part === 'xlsx' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'application/pdf' };
}
export async function retry(userId: string, token: string) { const j = await jobOf(userId, token); if (j.status === 'FAILED') void run(j.id); }
export async function cleanupExports() { const old = await db.exportJob.findMany({ where: { expiresAt: { lt: now() } } }); for (const j of old) await rm(path.join(DIR, j.id), { recursive: true, force: true }); return (await db.exportJob.deleteMany({ where: { id: { in: old.map((o) => o.id) } } })).count; }

// ---- Tarqatma variantlari ----
export type VariantOpt = { title: string; filter: Filter; count: number; variants: number; parallel: boolean; meta: Meta; accept?: boolean };
export function buildVariants(pool: Awaited<ReturnType<typeof qpool>>, o: { count: number; variants: number; parallel: boolean }, seed: number) {
  const r = rng(seed), codes = 'ABCD'.slice(0, o.variants).split('');
  // Bir xil taqsimot: savollar qiyinlik va ko‘nikma bo‘yicha guruhlanib, variantlarga navbat bilan beriladi
  const groups = new Map<string, typeof pool>(); for (const q of shuffle(pool, r)) { const k = `${q.difficulty}|${q.skillCode}`; groups.set(k, [...(groups.get(k) ?? []), q]); }
  let sets: (typeof pool)[];
  if (o.parallel) {
    sets = codes.map(() => []);
    // faqat har variantga bittadan yetadigan to‘liq to‘rtliklar (yoki juftliklar) olinadi
    const units = shuffle([...groups.values()].flatMap((g) => Array.from({ length: Math.floor(g.length / o.variants) }, (_, i) => g.slice(i * o.variants, (i + 1) * o.variants))), r).slice(0, o.count);
    if (units.length < o.count) return { ok: false as const, have: units.length };
    for (const u of units) u.forEach((q, i) => sets[i].push(q));
  } else { const base = shuffle(pool, r).slice(0, o.count); sets = codes.map(() => shuffle(base, r)); }
  return { ok: true as const, variants: codes.map((code, i) => ({ code, qs: sets[i].map((q) => { const it = qItem(q, r); return relabelExplained(explained(q), it.order); }) })) };
}
export async function makeVariants(userId: string, o: VariantOpt) {
  await noExam(userId);
  const paid = await can(userId, 'teacher');
  if (!paid && (o.count > 10 || o.variants > 2)) throw forbidden('Bepul demoda 10 savol va 2 variantgacha. Ko‘prog‘i Teacher Pro tarifida', 'PAYWALL');
  const pool = await qpool(userId, o.filter), have = pool.length;
  if (!have) throw new ApiError(409, 'EMPTY', 'Bu filtrga mos savol yo‘q', { available: 0 });
  if (have < o.count && !o.accept) throw new ApiError(409, 'SHORTAGE', `So‘ralgan ${o.count} tadan ${have} tasi topildi`, { available: have });
  const v = buildVariants(pool, { ...o, count: Math.min(o.count, have) }, Math.floor(Math.random() * 2 ** 31));
  if (!v.ok) throw new ApiError(409, 'PARALLEL', `Teng alohida to‘plam uchun bank yetmaydi: har variantga ${v.have} ta chiqadi. “Bir xil savollarni aralashtirish”ni tanlang`, { available: v.have });
  return create(userId, { kind: 'tarqatma', title: o.title, data: { meta: o.meta, variants: v.variants } satisfies VariantData, parts: ['student', 'key', 'solutions'] });
}
// ---- Shaxsiy hujjatlar ----
export async function makeTerms(userId: string, scope: Scope, layout: 'full' | 'blank' | 'cards', title: string) {
  await noExam(userId);
  const all = await listCards(userId, scope), paid = await can(userId, 'vocab');
  if (!all.length) throw new ApiError(409, 'EMPTY', 'Bu ro‘yxatda termin yo‘q');
  const cards = paid ? all : all.slice(0, 20); // bepul rejada 20 tagacha
  return create(userId, { kind: 'terminlar', title, data: { layout, cards: cards.map(({ my: _, ...c }) => c), cut: all.length - cards.length }, parts: ['doc'] });
}
export async function makeErrors(userId: string) {
  await noExam(userId);
  const rows = await db.reviewDue.findMany({ where: { userId, resolvedAt: null }, orderBy: { createdAt: 'desc' }, take: 60 }), vs = await db.questionVersion.findMany({ where: { id: { in: rows.map((r) => r.versionId) } }, include: { choices: true } });
  if (!rows.length) throw new ApiError(409, 'EMPTY', 'Ochiq xato yo‘q');
  return create(userId, { kind: 'xatolar', title: 'Xatolarim', data: { meta: { lang: 'BOTH', workspace: true, sheet: false }, variants: [{ code: '', qs: rows.map((r) => explained(vs.find((v) => v.id === r.versionId)!)) }] } satisfies VariantData, parts: ['student', 'solutions'] });
}
export async function makeTestPdf(userId: string, testId: string) {
  await noExam(userId);
  const t = await db.practiceTest.findFirst({ where: { id: testId, userId }, include: { assignment: true, contest: true } }); if (!t) throw notFound(); if (!revealed(t)) throw forbidden('Yechimlar hali ochilmagan', 'HIDDEN');
  const items = t.items as unknown as Item[];
  if (t.source === 'VOCAB') return makeTerms(userId, { ids: [...new Set(items.flatMap((i) => (i.k === 'c' ? [i.c] : [])))] }, 'full', t.title);
  const vs = await db.questionVersion.findMany({ where: { id: { in: items.flatMap((i) => (i.k === 'q' ? [i.v] : [])) } }, include: { choices: true } });
  return create(userId, { kind: 'test', title: t.title, data: { meta: { lang: 'BOTH', workspace: true, sheet: false }, variants: [{ code: '', qs: items.flatMap((i) => (i.k === 'q' ? [relabelExplained(explained(vs.find((v) => v.id === i.v)!), i.order)] : [])) }] } satisfies VariantData, parts: ['student', 'solutions'] });
}
export async function makeBook(userId: string, bookId: string, chapters: string[], pages: string) {
  await noExam(userId);
  if (!(await canRead(userId, bookId))) throw forbidden('Kitob PDF tegishli tarifda ochiladi', 'PAYWALL');
  const b = bookOf(bookId), lic = await db.license.findUnique({ where: { id: 'own' } });
  if (!lic?.downloadAllowed) throw forbidden('Tarqatish huquqi tasdiqlanmagan', 'LICENSE');
  if (chapters.some((c) => !b.chapters.some((x) => x.id === c))) throw bad('Bob topilmadi');
  if (pages && !/^\d{1,3}(-\d{1,3})?(,\d{1,3}(-\d{1,3})?)*$/.test(pages)) throw bad('Sahifa oralig‘i: 2-5 yoki 1,3-4');
  return create(userId, { kind: 'book', title: b.title, data: { bookId, chapters: chapters.length ? chapters : b.chapters.map((c) => c.id), pages: pages || undefined }, parts: ['doc'] });
}
export async function makeReport(userId: string, assignmentId: string) { const r = await groupReport(userId, assignmentId); return create(userId, { kind: 'hisobot', title: `${r.group.name}: ${r.a.title}`, data: JSON.parse(JSON.stringify(r)), parts: ['doc', 'xlsx'] }); }
// Foydalanuvchi matni formula bo‘lib ishlamasin
export const safeCell = (v: string | null | undefined) => (v && /^[=+\-@\t\r]/.test(v) ? `'${v}` : v ?? '');
export async function xlsx(r: Awaited<ReturnType<typeof groupReport>>) {
  const { default: Excel } = await import('exceljs'), wb = new Excel.Workbook(), ws = wb.addWorksheet('Natijalar'), d = (x: Date | string) => new Date(x).toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
  ws.addRow(['Guruh', safeCell(r.group.name)]); ws.addRow(['Topshiriq', safeCell(r.a.title)]); ws.addRow(['Muddat', `${d(r.a.startsAt)} — ${d(r.a.dueAt)}`]); ws.addRow(['Mezon', { BEST: 'Eng yaxshi urinish', LAST: 'Oxirgi urinish', FIRST: 'Birinchi urinish' }[r.a.grading as 'BEST'] + '. Topshirmagan ish 0% hisoblanmaydi']); ws.addRow([]);
  ws.addRow(['O‘quvchi', 'Holat', 'To‘g‘ri', 'Jami', 'Foiz', 'Daqiqa', 'Urinish']).font = { bold: true };
  for (const x of r.rows) ws.addRow([safeCell(x.name), x.status, x.correct, x.total, x.percent === null ? '' : x.percent / 100, x.minutes, x.attempts]);
  ws.getColumn(5).numFmt = '0%'; ws.columns.forEach((c, i) => { c.width = i === 0 ? 28 : 16; });
  const h = wb.addWorksheet('Savollar'); h.addRow(['№', 'Mavzu', 'Savol', 'To‘g‘ri', 'Topshirganlar']).font = { bold: true }; for (const q of r.hard) h.addRow([q.idx + 1, safeCell(q.skill), safeCell(q.text.replace(/\$/g, '')), q.ok, q.n]); h.getColumn(3).width = 80;
  return Buffer.from(await wb.xlsx.writeBuffer());
}
