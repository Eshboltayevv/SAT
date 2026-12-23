import { randomBytes } from 'node:crypto';
import { db } from '../lib/db';
import { DAY } from '../lib/domain';
import { now, rng, shuffle } from '../lib/srs';
import { can, on } from './access';
import { audit, type CurrentUser } from './auth';
import { visible } from './content';
import { ApiError, bad, forbidden, notFound, rateLimit } from './http';
import { createTest, qItem, qpool, revealed, summary, vocabItems, type Filter, type Item, type Mode } from './tests';
import { listCards, openCards } from './vocab';
import { parseItems, checkItems, writeItem } from './import';

export async function orgOf(userId: string) { return db.orgMember.findFirst({ where: { userId }, include: { org: true } }); }
// O‘z guruhi yoki o‘z tashkilotidagi guruh (boshqaruvchi uchun)
export async function myGroup(userId: string, id: string) {
  const g = await db.group.findUnique({ where: { id } });
  if (!g) throw notFound();
  if (g.ownerId === userId) return g;
  if (g.orgId && (await db.orgMember.findFirst({ where: { orgId: g.orgId, userId, role: 'MANAGER' } }))) return g;
  throw notFound(); // begona guruh borligini ham bildirmaymiz
}
export async function createGroup(u: CurrentUser, name: string, inOrg: boolean) {
  if (u.isGuest) throw forbidden('Guruh ochish uchun hisob kerak', 'NEED_ACCOUNT');
  const mine = await db.group.count({ where: { ownerId: u.id, archivedAt: null } });
  if (mine >= 1 && !(await can(u.id, 'teacher'))) throw forbidden('Bepul rejada bitta guruh ochiladi. Ko‘proq guruh Teacher Pro tarifida', 'PAYWALL');
  let orgId: string | null = null;
  if (inOrg) { const m = await orgOf(u.id); if (!m) throw forbidden(); if ((await db.group.count({ where: { orgId: m.orgId, archivedAt: null } })) >= m.org.maxGroups) throw bad('Markazning guruh kvotasi tugagan', 'QUOTA'); orgId = m.orgId; }
  if (!u.usage || u.usage === 'SELF') await db.user.update({ where: { id: u.id }, data: { usage: u.usage ? 'BOTH' : 'TEACH' } });
  return { id: (await db.group.create({ data: { ownerId: u.id, name, orgId } })).id };
}
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export async function invite(userId: string, groupId: string, days: number) {
  await myGroup(userId, groupId);
  const code = [...randomBytes(10)].map((b) => ABC[b % 32]).join('');
  await db.$transaction([db.groupInvite.updateMany({ where: { groupId, revokedAt: null }, data: { revokedAt: now() } }), db.groupInvite.create({ data: { code, groupId, expiresAt: new Date(now().getTime() + days * DAY) } })]);
  return { code };
}
export async function revokeInvite(userId: string, groupId: string) { await myGroup(userId, groupId); await db.groupInvite.updateMany({ where: { groupId, revokedAt: null }, data: { revokedAt: now() } }); }
export async function join(u: CurrentUser, code: string, ip: string) {
  rateLimit(`join:${u.id}`, 10, 600); rateLimit(`joinip:${ip}`, 40, 600);
  if (u.isGuest) throw forbidden('Guruhga qo‘shilish uchun hisob oching', 'NEED_ACCOUNT');
  const i = await db.groupInvite.findUnique({ where: { code: code.toUpperCase().replace(/[^A-Z0-9]/g, '') }, include: { group: { include: { org: true } } } });
  if (!i || i.revokedAt || i.expiresAt < now() || i.group.archivedAt) throw new ApiError(404, 'BAD_CODE', 'Kod noto‘g‘ri yoki muddati tugagan');
  if (i.group.ownerId === u.id) throw bad('Bu sizning guruhingiz');
  const was = await db.groupMember.findUnique({ where: { groupId_studentId: { groupId: i.groupId, studentId: u.id } } });
  if (!was || was.removedAt) {
    const n = await db.groupMember.count({ where: { groupId: i.groupId, removedAt: null } }), paid = i.group.orgId || (await can(i.group.ownerId, 'teacher'));
    if (!paid && n >= 5) throw bad('Bepul guruhda 5 o‘quvchigacha. O‘qituvchiga ayting', 'QUOTA');
    if (i.group.org && (await db.groupMember.findMany({ where: { removedAt: null, group: { orgId: i.group.orgId } }, distinct: ['studentId'] })).length >= i.group.org.maxStudents) throw bad('Markazning o‘quvchi kvotasi tugagan', 'QUOTA');
  }
  await db.groupMember.upsert({ where: { groupId_studentId: { groupId: i.groupId, studentId: u.id } }, create: { groupId: i.groupId, studentId: u.id }, update: { removedAt: null } });
  return { id: i.groupId, name: i.group.name };
}
export async function removeMember(userId: string, groupId: string, studentId: string) { await myGroup(userId, groupId); await db.groupMember.updateMany({ where: { groupId, studentId }, data: { removedAt: now() } }); }
export type NewAssignment = { groupId: string; title: string; kind: 'TEST' | 'VOCAB' | 'LESSON'; refId?: string; filter?: Filter; topic?: string; mode?: Mode; count: number; studentIds: string[]; startsAt: Date; dueAt: Date; maxAttempts: number; allowLate: boolean; reveal: string; grading: string; minutes: number; accept?: boolean };
export async function assign(userId: string, a: NewAssignment) {
  const g = await myGroup(userId, a.groupId);
  if (a.dueAt <= a.startsAt) throw bad('Muddat boshlanishdan keyin bo‘lsin');
  if (!['AFTER_SUBMIT', 'AFTER_DUE', 'NEVER'].includes(a.reveal) || !['BEST', 'LAST', 'FIRST'].includes(a.grading)) throw bad('Qoida noto‘g‘ri');
  const members = (await db.groupMember.findMany({ where: { groupId: g.id, removedAt: null } })).map((m) => m.studentId);
  if (a.studentIds.some((s) => !members.includes(s))) throw bad('Tanlangan o‘quvchi bu guruhda emas');
  let items: Item[] = [], have = a.count;
  const seed = Math.floor(Math.random() * 2 ** 31), r = rng(seed);
  if (a.kind === 'LESSON') { if (!a.refId || !(await db.lesson.findFirst({ where: { id: a.refId, ...visible() } }))) throw bad('Dars tanlanmagan'); }
  else if (a.kind === 'VOCAB') { const ids = new Set((await listCards(userId, { topic: a.topic })).map((c) => c.id)), all = await openCards(userId), pool = all.filter((c) => ids.has(c.id)); have = pool.length; items = vocabItems(shuffle(pool, r).slice(0, a.count), all, a.mode ?? 'mix', seed); }
  else { const pool = await qpool(userId, a.filter ?? {}); have = pool.length; items = shuffle(pool, r).slice(0, a.count).map((q) => qItem(q, r)); }
  if (a.kind !== 'LESSON' && have < a.count && !a.accept) throw new ApiError(409, have ? 'SHORTAGE' : 'EMPTY', `So‘ralgan ${a.count} tadan ${have} tasi topildi`, { available: have });
  // items shu yerda muzlaydi: savol keyin tahrirlansa ham topshiriq eski versiyada qoladi
  return { id: (await db.assignment.create({ data: { groupId: g.id, title: a.title, kind: a.kind, refId: a.kind === 'LESSON' ? a.refId : a.minutes ? String(a.minutes) : null, items, studentIds: a.studentIds, startsAt: a.startsAt, dueAt: a.dueAt, maxAttempts: a.maxAttempts, allowLate: a.allowLate, reveal: a.reveal, grading: a.grading } })).id };
}
export async function myAssignments(userId: string) {
  const ms = await db.groupMember.findMany({ where: { studentId: userId, removedAt: null }, include: { group: { include: { assignments: { orderBy: { dueAt: 'asc' }, include: { tests: { where: { userId }, include: { answers: true, assignment: true, contest: true } } } } } } } });
  const done = new Map((await db.lessonProgress.findMany({ where: { userId, finishedAt: { not: null } } })).map((l) => [l.lessonId, l.finishedAt!]));
  return ms.flatMap((m) => m.group.assignments.filter((a) => forStudent(a, userId)).map((a) => ({ id: a.id, title: a.title, group: m.group.name, kind: a.kind, refId: a.refId, startsAt: a.startsAt, dueAt: a.dueAt, open: a.startsAt <= now() && (a.allowLate || a.dueAt > now()), attempts: a.tests.length, maxAttempts: a.maxAttempts, openTest: a.tests.find((t) => t.status === 'OPEN')?.id ?? null, lastTest: a.tests.filter((t) => t.status === 'DONE').at(-1)?.id ?? null, done: a.kind === 'LESSON' ? done.has(a.refId!) : a.tests.some((t) => t.status === 'DONE') })));
}
const forStudent = (a: { studentIds: unknown }, id: string) => { const s = a.studentIds as string[]; return !s.length || s.includes(id); };
export async function startAssignment(userId: string, id: string) {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM "Assignment" WHERE id = ${id} FOR UPDATE`;
    const a = await tx.assignment.findUnique({ where: { id }, include: { tests: { where: { userId } } } });
    if (!a || !forStudent(a, userId) || !(await tx.groupMember.findFirst({ where: { groupId: a.groupId, studentId: userId, removedAt: null } }))) throw notFound();
    const open = a.tests.find((t) => t.status === 'OPEN'); if (open) return { id: open.id };
    if (a.startsAt > now()) throw bad('Topshiriq hali ochilmagan'); if (a.dueAt < now() && !a.allowLate) throw bad('Muddat tugagan', 'CLOSED');
    if (a.tests.length >= a.maxAttempts) throw bad('Urinishlar tugagan', 'ATTEMPTS');
    const min = Number(a.refId) || 0;
    const t = await tx.practiceTest.create({ data: { userId, source: a.kind === 'VOCAB' ? 'VOCAB' : 'QUESTIONS', mode: 'assignment', title: a.title, seed: 0, config: { reveal: 'end', count: (a.items as unknown[]).length }, items: a.items as object[], assignmentId: a.id, startedAt: now(), deadlineAt: min ? new Date(now().getTime() + min * 60000) : null } });
    return { id: t.id };
  });
}
export async function groupReport(userId: string, assignmentId: string) {
  const a = await db.assignment.findUnique({ where: { id: assignmentId }, include: { group: { include: { members: { include: { student: { select: { id: true, name: true, email: true } } } } } }, tests: { include: { answers: true, assignment: true, contest: true }, orderBy: { startedAt: 'asc' } } } });
  if (!a) throw notFound(); await myGroup(userId, a.groupId);
  const items = a.items as unknown as Item[], lessons = a.kind === 'LESSON' ? new Map((await db.lessonProgress.findMany({ where: { lessonId: a.refId!, finishedAt: { not: null }, userId: { in: a.group.members.map((m) => m.studentId) } } })).map((l) => [l.userId, l])) : new Map();
  const rows = a.group.members.filter((m) => !m.removedAt && forStudent(a, m.studentId)).map((m) => {
    const ts = a.tests.filter((t) => t.userId === m.studentId), done = ts.filter((t) => t.status === 'DONE'), res = done.map((t) => ({ t, s: teacherSum(t) }));
    const best = a.grading === 'LAST' ? res.at(-1) : a.grading === 'FIRST' ? res[0] : [...res].sort((x, y) => y.s.correct - x.s.correct)[0], lp = lessons.get(m.studentId);
    const base = { id: m.studentId, name: m.student.name ?? 'Ismsiz' };
    if (a.kind === 'LESSON') return { ...base, status: lp ? (lp.finishedAt > a.dueAt ? 'Kechikkan' : 'Topshirgan') : 'Topshirmagan', percent: lp ? Math.round(lp.score * 100) : null, correct: null, total: null, minutes: null, attempts: lp ? 1 : 0, test: null };
    return { ...base, status: best ? (best.t.isLate ? 'Kechikkan' : 'Topshirgan') : ts.length ? 'Boshlagan' : 'Boshlamagan', percent: best ? Math.round((best.s.correct / Math.max(1, best.s.total)) * 100) : null, correct: best?.s.correct ?? null, total: best?.s.total ?? null, minutes: best ? Math.round(best.s.timeMs / 6000) / 10 : null, attempts: ts.length, test: best?.t.id ?? null };
  });
  const used = rows.flatMap((r) => (r.test ? [a.tests.find((t) => t.id === r.test)!] : []));
  const qs = new Map((await db.questionVersion.findMany({ where: { id: { in: items.flatMap((i) => (i.k === 'q' ? [i.v] : [])) } } })).map((q) => [q.id, q])), cs = new Map((await db.card.findMany({ where: { id: { in: items.flatMap((i) => (i.k === 'c' ? [i.c] : [])) } } })).map((c) => [c.id, c]));
  const hard = items.map((i, idx) => { const ans = used.map((t) => t.answers.find((x) => x.idx === idx)), ok = ans.filter((x) => x?.isCorrect).length; const q = i.k === 'q' ? qs.get(i.v)! : null; return { idx, skill: q?.skillCode ?? (i.k === 'c' ? cs.get(i.c)!.topic : ''), text: q ? q.stem : cs.get((i as { c: string }).c)!.term, ok, answered: ans.filter((x) => x && x.isCorrect !== null).length, n: used.length }; });
  return { a: { id: a.id, title: a.title, kind: a.kind, dueAt: a.dueAt, startsAt: a.startsAt, grading: a.grading, reveal: a.reveal, maxAttempts: a.maxAttempts, allowLate: a.allowLate }, group: { id: a.group.id, name: a.group.name }, rows, hard };
}
const teacherSum = (t: Parameters<typeof summary>[0]) => { const s = summary({ ...t, contest: null }); return { ...s, correct: s.correct ?? 0 }; };
// Guruh qiynalgan mavzudan yangi topshiriq: 50% dan past savollar ko‘nikmasi
export async function reteach(userId: string, assignmentId: string) {
  const r = await groupReport(userId, assignmentId), weak = [...new Set(r.hard.filter((h) => h.n && h.ok / h.n < 0.5).map((h) => h.skill))];
  if (!weak.length) throw bad('50 foizdan past savol yo‘q');
  const old = await db.assignment.findUniqueOrThrow({ where: { id: assignmentId } }), start = now();
  const items = old.items as unknown as Item[], usedQ = new Set((await db.questionVersion.findMany({ where: { id: { in: items.flatMap((i) => (i.k === 'q' ? [i.v] : [])) } } })).map((q) => q.questionId));
  const common = { groupId: old.groupId, title: `${old.title}: qayta ishlash`, count: 5, accept: true, studentIds: [], startsAt: start, dueAt: new Date(start.getTime() + 3 * DAY), maxAttempts: 2, allowLate: true, reveal: 'AFTER_SUBMIT', grading: 'BEST', minutes: 0 };
  return r.a.kind === 'VOCAB' ? assign(userId, { ...common, kind: 'VOCAB', topic: weak[0] }) : assign(userId, { ...common, kind: 'TEST', filter: { skills: weak, exclude: [...usedQ] } });
}
export async function teacherImport(u: CurrentUser, text: string, commit: boolean) {
  if (u.isGuest) throw forbidden('Hisob kerak', 'NEED_ACCOUNT');
  let items; try { items = parseItems(text); } catch (e) { throw bad(`Faylni o‘qib bo‘lmadi: ${(e as Error).message}`); }
  if (!Array.isArray(items) || !items.length || items.length > 300) throw bad('1 tadan 300 tagacha savol kiriting');
  const issues = checkItems(items.map((i) => ({ ...i, bank: 'REVIEW' as const, hints: [i.hints?.[0] || '—', i.hints?.[1] || '—'] as [string, string] }))), errors = issues.filter((i) => i.level === 'xato').length;
  let written = 0;
  // Shaxsiy bank: id egasiga bog‘lanadi, umumiy bankka tushmaydi, takror import yozuvni ko‘paytirmaydi
  if (commit && !errors) await db.$transaction(async (tx) => { for (const i of items) if ((await writeItem(tx, { ...i, id: `T-${u.id.slice(0, 8)}-${i.id}`, bank: 'TEACHER' as never }, `O‘qituvchi: ${u.name}. Mualliflikni o‘qituvchi tasdiqlagan`, true, u.id)).changed) written++; }, { timeout: 30000 });
  return { count: items.length, issues, errors, written };
}
export async function orgAdd(user: CurrentUser, email: string) {
  const m = await db.orgMember.findFirst({ where: { userId: user.id, role: 'MANAGER' }, include: { org: true } }); if (!m) throw forbidden();
  const t = await db.user.findUnique({ where: { email: email.toLowerCase() } }); if (!t) throw bad('Bunday hisob topilmadi');
  if (await db.orgMember.findFirst({ where: { userId: t.id, orgId: { not: m.orgId } } })) throw bad('Bu odam boshqa markazga biriktirilgan');
  if ((await db.orgMember.count({ where: { orgId: m.orgId, role: 'TEACHER' } })) >= m.org.maxTeachers) throw bad('O‘qituvchi kvotasi tugagan', 'QUOTA');
  await db.orgMember.createMany({ data: [{ orgId: m.orgId, userId: t.id, role: 'TEACHER' }], skipDuplicates: true }); await audit(user.id, 'org.add', `${m.orgId}:${t.id}`);
}
export async function orgRemove(user: CurrentUser, userId: string) {
  const m = await db.orgMember.findFirst({ where: { userId: user.id, role: 'MANAGER' } }); if (!m) throw forbidden();
  await db.orgMember.deleteMany({ where: { orgId: m.orgId, userId, role: 'TEACHER' } }); await audit(user.id, 'org.remove', `${m.orgId}:${userId}`);
}
export { createTest, on, revealed };
