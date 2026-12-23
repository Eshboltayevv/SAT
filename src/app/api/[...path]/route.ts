import { NextResponse } from 'next/server';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { db } from '@/lib/db';
import { DAY, CAUSES } from '@/lib/domain';
import * as A from '@/server/auth';
import * as L from '@/server/learn';
import * as X from '@/server/exam';
import * as P from '@/server/pay';
import * as M from '@/server/admin';
import { can, noExam, on } from '@/server/access';
import { bookCap } from '@/server/books';
import { jobFile } from '@/server/export';
import { POST2, scanUpload, telegramHook } from '@/server/routes2';
import { PLANS, type PlanId } from '@/lib/domain';
import { ApiError, bad, forbidden, int, notFound, rateLimit, str } from '@/server/http';

type Ctx = { req: Request; b: Record<string, unknown>; raw: string; p: string[]; ip: string };
type H = (c: Ctx) => Promise<unknown>;
const conf = (v: unknown) => int(v ?? 2, 'Ishonch darajasi', 1, 3);
const time = (v: unknown) => int(Math.round(Number(v) || 0), 'Vaqt', 0, 86400000);

const POST: Record<string, H> = {
  ...POST2,
  'auth/register': async ({ b, ip }) => { rateLimit(`reg:${ip}`, 20, 3600); await A.register({ email: str(b.email, 'Email'), password: str(b.password, 'Parol'), name: str(b.name, 'Ism', 80), isMinor: b.isMinor === true, guardianOk: b.guardianOk === true, terms: b.terms === true }); },
  'auth/login': async ({ b, ip }) => { const email = str(b.email, 'Email'); rateLimit(`login:${ip}:${email.toLowerCase()}`, 8, 600); const u = await A.login(email, str(b.password, 'Parol')); return { role: u.role }; },
  'auth/logout': async () => A.logout(),
  'diag/start': async ({ b }) => L.diagState((await A.ensureUser()).id, b.restart === true, b.track === 'MATH' ? 'MATH' : 'COMPLETE'),
  'diag/save': async ({ b }) => { const u = await A.requireUser(); await L.diagSave(u.id, { versionId: str(b.versionId, 'Savol'), raw: str(b.raw, 'Javob', 20), confidence: b.confidence == null ? null : conf(b.confidence), timeMs: time(b.timeMs) }); },
  'diag/submit': async () => L.diagSubmit((await A.requireUser()).id),
  'diag/extra': async () => L.diagExtra((await A.requireUser()).id),
  'lesson/open': async ({ b }) => { const u = await A.ensureUser(); const id = str(b.lessonId, 'Dars'); await L.lessonOpen(u.id, id); return { state: await L.lessonState(u.id, id) }; },
  'lesson/finish': async ({ b }) => L.lessonFinish((await A.requireUser()).id, str(b.lessonId, 'Dars')),
  'practice/set': async ({ b }) => L.practiceSet((await A.ensureUser()).id, { skill: b.skill ? str(b.skill, "Ko‘nikma") : undefined, section: b.section ? str(b.section, "Bo‘lim") : undefined, difficulty: b.difficulty ? int(b.difficulty, 'Qiyinlik', 1, 3) : undefined }),
  'practice/check': async ({ b }) => L.practiceCheck((await A.ensureUser()).id, { versionId: str(b.versionId, 'Savol'), raw: str(b.raw, 'Javob', 20), confidence: conf(b.confidence), timeMs: time(b.timeMs), ref: str(b.ref, 'Mashq', 60) }),
  'practice/finish': async ({ b }) => L.practiceFinish((await A.requireUser()).id, str(b.ref, 'Mashq', 60)),
  'tutor': async ({ b }) => { const u = await A.ensureUser(); await noExam(u.id); return L.tutorHint(u.id, str(b.versionId, 'Savol'), int(b.level, 'Daraja', 1, 2)); },
  'errors/cause': async ({ b }) => { const c = str(b.cause, 'Sabab'); if (!CAUSES.some((x) => x[0] === c)) throw bad("Sabab noto‘g‘ri"); await L.setCause((await A.requireUser()).id, str(b.id, 'Xato'), c); },
  'review/question': async ({ b }) => L.reviewQuestion((await A.requireUser()).id, str(b.id, 'Xato')),
  'review/answer': async ({ b }) => L.reviewAnswer((await A.requireUser()).id, { id: str(b.id, 'Xato'), versionId: str(b.versionId, 'Savol'), raw: str(b.raw, 'Javob', 20), confidence: conf(b.confidence), timeMs: time(b.timeMs) }),
  'exam/start': async ({ b }) => ({ id: await X.startExam((await A.ensureUser()).id, str(b.formId, 'Forma')) }),
  'exam/save': async ({ b }) => {
    if (!Array.isArray(b.items) || b.items.length > 60) throw bad("Javoblar noto‘g‘ri");
    const items = (b.items as Record<string, unknown>[]).map((i) => ({ versionId: str(i.versionId, 'Savol'), raw: i.raw == null || i.raw === '' ? null : str(i.raw, 'Javob', 20), flagged: i.flagged === true, timeMs: time(i.timeMs), baseRev: int(i.baseRev, 'Versiya', 0, 1e6), mid: str(i.mid, 'Kalit', 64) }));
    return X.examSave((await A.requireUser()).id, str(b.attemptId, 'Sinov'), int(b.step, 'Qism', 0, 20), items);
  },
  'exam/submit': async ({ b }) => X.examSubmit((await A.requireUser()).id, str(b.attemptId, 'Sinov'), int(b.step, 'Qism', 0, 20)),
  'pay/order': async ({ b }) => { if (!on('catalog2') && !(PLANS[b.plan as PlanId] as { legacy?: boolean } | undefined)?.legacy) throw bad('Bu tarif hozir yopiq'); const o = await P.createOrder(await A.requireUser(), str(b.plan, 'Tarif'), str(b.provider ?? 'sandbox', 'Provayder')); return { id: o.id }; },
  'pay/sandbox': async ({ b }) => { const t = str(b.type, 'Amal'); if (!['PAID', 'CANCELED', 'REFUNDED'].includes(t)) throw bad("Amal noto‘g‘ri"); return P.sandboxAct((await A.requireUser()).id, str(b.orderId, 'Buyurtma'), t as P.PayEvent['type']); },
  'pay/webhook/sandbox': async ({ raw, req }) => P.applyEvent('sandbox', P.sandbox.verify(raw, req.headers.get('x-signature'))),
  'pay/webhook/click': async ({ raw }) => P.clickCallback(Object.fromEntries(new URLSearchParams(raw)) as P.ClickParams),
  'profile': async ({ b }) => {
    const u = await A.requireUser();
    const examDate = b.examDate ? new Date(str(b.examDate, 'Sana')) : null;
    if (examDate && (Number.isNaN(examDate.getTime()) || examDate < new Date())) throw bad("Imtihon sanasi kelajakda bo‘lsin");
    if (![15, 30, 60, 90].includes(b.dailyMinutes as number)) throw bad('Kunlik vaqt 15, 30, 60 yoki 90 daqiqa');
    await db.user.update({ where: { id: u.id }, data: { examDate, dailyMinutes: b.dailyMinutes as number, ...(b.name ? { name: str(b.name, 'Ism', 80) } : {}), ...(['ADMIN', 'REVIEWER', 'TEACHER'].includes(u.role) && typeof b.qualification === 'string' ? { qualification: b.qualification.slice(0, 200) || null } : {}) } });
  },
  'profile/parent': async ({ b }) => {
    const u = await A.requireUser();
    if (b.revoke === true) { await db.parentLink.updateMany({ where: { studentId: u.id }, data: { revokedAt: new Date() } }); await db.consent.create({ data: { userId: u.id, kind: 'parent_view', granted: false, version: '1' } }); return; }
    if (b.consent !== true) throw bad("Ota-onaga ko‘rsatish uchun alohida rozilik kerak");
    const t = A.token();
    await db.$transaction([db.parentLink.updateMany({ where: { studentId: u.id, revokedAt: null }, data: { revokedAt: new Date() } }), db.parentLink.create({ data: { tokenHash: A.sha(t), studentId: u.id, expiresAt: new Date(Date.now() + 90 * DAY) } }), db.consent.create({ data: { userId: u.id, kind: 'parent_view', granted: true, version: '1' } })]);
    return { path: `/ota-ona/${t}` };
  },
  'profile/delete': async ({ b }) => {
    const u = await A.requireUser();
    if (String(b.confirm).replace(/[^A-Z]/g, '') !== 'OCHIRISH') throw bad('Tasdiqlash uchun O\u2018CHIRISH deb yozing');
    await db.$transaction([db.paymentOrder.updateMany({ where: { userId: u.id }, data: { userId: null } }), db.event.updateMany({ where: { userId: u.id }, data: { userId: null } }), db.user.delete({ where: { id: u.id } })]);
    await A.logout();
  },
  'track': async ({ b, ip }) => {
    if (b.name !== 'visit') throw bad("Noma’lum hodisa");
    rateLimit(`visit:${ip}`, 60, 3600);
    const src = (b.utm ?? {}) as Record<string, unknown>;
    const utm = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].filter((k) => typeof src[k] === 'string').map((k) => [k, (src[k] as string).slice(0, 80)]));
    await A.track((await A.getUser())?.id ?? null, 'visit', utm);
  },
  'admin/review': async ({ b }) => M.reviewStep(await A.requireRole('ADMIN', 'REVIEWER'), { kind: b.kind === 'lesson' ? 'lesson' : 'question', id: str(b.id, 'Yozuv'), decision: b.decision === 'approve' ? 'approve' : 'reject', note: typeof b.note === 'string' ? b.note.slice(0, 1000) : '', human: b.human === true }),
  'admin/import': async ({ b }) => M.importItems(await A.requireRole('ADMIN'), str(b.text, 'Fayl', 5_000_000), b.commit === true),
  'admin/link': async ({ b }) => {
    const u = await A.requireRole('ADMIN');
    const [t, s] = await Promise.all([db.user.findUnique({ where: { email: str(b.teacher, "O‘qituvchi").toLowerCase() } }), db.user.findUnique({ where: { email: str(b.student, "O‘quvchi").toLowerCase() } })]);
    if (t?.role !== 'TEACHER' || s?.role !== 'STUDENT') throw bad("O‘qituvchi yoki o‘quvchi hisobi topilmadi");
    await db.teacherLink.upsert({ where: { teacherId_studentId: { teacherId: t.id, studentId: s.id } }, create: { teacherId: t.id, studentId: s.id }, update: {} });
    await A.audit(u.id, 'teacher.link', `${t.id}:${s.id}`);
  },
};
const GET: Record<string, H> = {
  'health': async () => { await db.$queryRaw`SELECT 1`; return { db: 'ok' }; },
  'exam/state': async ({ req }) => X.examState((await A.requireUser()).id, str(new URL(req.url).searchParams.get('id'), 'Sinov')),
};

async function pdf(id: string) {
  const u = await A.ensureUser();
  const r = await db.resource.findUnique({ where: { id }, include: { license: true } });
  if (!r?.filePath) throw notFound();
  if (!r.license.downloadAllowed || (r.license.expiresAt && r.license.expiresAt < new Date())) throw forbidden('Bu faylni tarqatish huquqi tasdiqlanmagan', 'LICENSE');
  await noExam(u.id);
  if (r.access === 'paid' && !(await can(u.id, ...bookCap(id)))) throw forbidden('PDF tegishli tarifda ochiladi', 'PAYWALL');
  const buf = await readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), 'storage', path.basename(r.filePath)));
  return new Response(new Uint8Array(buf), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${path.basename(r.filePath)}"`, 'Cache-Control': 'private, no-store' } });
}

async function file(token: string, part: string) {
  const f = await jobFile((await A.requireUser()).id, token, part);
  return new Response(new Uint8Array(f.buf), { headers: { 'Content-Type': f.type, 'Content-Disposition': `attachment; filename="${f.name}"`, 'Cache-Control': 'private, no-store' } });
}
async function run(req: Request, table: Record<string, H>, p: string[]) {
  try {
    if (req.method === 'GET' && p[0] === 'pdf' && p.length === 2) return await pdf(p[1]);
    if (req.method === 'GET' && p[0] === 'fayl' && p.length === 3) return await file(p[1], p[2]);
    const h = table[p.join('/')] ?? (req.method === 'POST' && p.join('/') === 'scan/image' ? async () => scanUpload(req) : req.method === 'POST' && p.join('/') === 'telegram/webhook' ? async ({ raw }: Ctx) => telegramHook(req, raw) : undefined);
    if (!h) throw notFound();
    const hook = p.at(1) === 'webhook' && ['pay', 'telegram'].includes(p[0]), bin = p[0] === 'scan' && p[1] === 'image';
    if (req.method === 'POST' && !hook) { // CSRF: SameSite cookie + manba tekshiruvi
      const o = req.headers.get('origin');
      if (o && new URL(o).host !== req.headers.get('host') && new URL(o).host !== process.env.PUBLIC_HOST) throw forbidden("So‘rov manbasi noto‘g‘ri", 'ORIGIN');
    }
    const raw = req.method === 'POST' && !bin ? await req.text() : '';
    let b = {};
    if (raw && !hook) { try { b = JSON.parse(raw); } catch { throw bad("So‘rov noto‘g‘ri"); } if (!b || typeof b !== 'object') throw bad("So‘rov noto‘g‘ri"); }
    const out = await h({ req, b, raw, p, ip: req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'local' });
    return NextResponse.json(out ?? { ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    if (e instanceof ApiError) return NextResponse.json({ error: e.message, code: e.code, ...e.extra }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: "Serverda xato. Qayta urinib ko‘ring", code: 'SERVER' }, { status: 500 });
  }
}
type R = { params: Promise<{ path: string[] }> };
const get = async (req: Request, { params }: R) => run(req, GET, (await params).path);
const post = async (req: Request, { params }: R) => run(req, POST, (await params).path);
export { get as GET, post as POST };
