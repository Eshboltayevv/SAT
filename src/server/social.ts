// Statistika, bugungi reja, musobaqa, sertifikat.
import { randomBytes } from 'node:crypto';
import { db } from '../lib/db';
import { DAY, MATH_DOMAINS, SKILLS } from '../lib/domain';
import { dayKey, now, rng, shuffle } from '../lib/srs';
import { can } from './access';
import type { CurrentUser } from './auth';
import { visible } from './content';
import { bad, notFound } from './http';
import { lastDiag, lessonRefs } from './learn';
import { myAssignments } from './groups';
import { qItem, qpool, summary, vocabItems, type Item } from './tests';
import { openCards, vocabStats } from './vocab';

const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s.length ? Math.round((s[Math.floor((s.length - 1) / 2)] + s[Math.ceil((s.length - 1) / 2)]) / 2) : null; };
export async function domainStats(userId: string) {
  const [rs, ts] = await Promise.all([db.response.findMany({ where: { attempt: { userId } }, include: { version: { select: { domain: true, section: true, questionId: true } } }, orderBy: { savedAt: 'asc' } }), db.testAnswer.findMany({ where: { versionId: { not: null }, test: { userId, assignmentId: null } }, orderBy: { at: 'asc' } })]);
  const vs = new Map((await db.questionVersion.findMany({ where: { id: { in: ts.map((t) => t.versionId!) }, question: { ownerId: null } }, select: { id: true, domain: true, section: true, questionId: true } })).map((v) => [v.id, v]));
  const all = [...rs.map((r) => ({ v: r.version, ok: r.isCorrect, ms: r.timeMs, helped: false, at: r.savedAt })), ...ts.flatMap((t) => (vs.has(t.versionId!) ? [{ v: vs.get(t.versionId!)!, ok: t.isCorrect, ms: t.timeMs, helped: t.helped, at: t.at }] : []))].sort((a, b) => a.at.getTime() - b.at.getTime());
  const seen = new Set<string>(), by = new Map<string, { domain: string; section: string; ok: number; answered: number; blank: number; fresh: number; freshOk: number; again: number; againOk: number; helped: number; helpedOk: number; ms: number[] }>();
  for (const x of all) { const d = by.get(x.v.domain) ?? { domain: x.v.domain, section: x.v.section, ok: 0, answered: 0, blank: 0, fresh: 0, freshOk: 0, again: 0, againOk: 0, helped: 0, helpedOk: 0, ms: [] }; by.set(x.v.domain, d); if (x.ok === null) { d.blank++; continue; } const k = +x.ok; d.answered++; d.ok += k; if (seen.has(x.v.questionId)) { d.again++; d.againOk += k; } else { d.fresh++; d.freshOk += k; } seen.add(x.v.questionId); if (x.helped) { d.helped++; d.helpedOk += k; } if (x.ms > 0) d.ms.push(x.ms); }
  return [...by.values()].map(({ ms, ...d }) => ({ ...d, medianSec: ms.length ? Math.round(median(ms)! / 1000) : null, enough: d.answered >= 8 })).sort((a, b) => a.section.localeCompare(b.section) || MATH_DOMAINS.indexOf(a.domain) - MATH_DOMAINS.indexOf(b.domain));
}
export type Todo = { title: string; why: string; minutes: number; href: string; kind: string };
// Bugungi vazifalar: muddati kelgan kartalar → topshiriq → xato → zaif ko‘nikma → dars → mashq. Vaqtga sig‘maganlari ertaga o‘tadi.
export async function today(u: CurrentUser): Promise<{ tasks: Todo[]; later: number; budget: number; done: number }> {
  const track = u.track ?? 'COMPLETE', budget = u.dailyMinutes, secs = track === 'MATH' ? ['MATH'] : track === 'ENGLISH' ? ['RW'] : ['MATH', 'RW'], caps = { MATH: await can(u.id, 'math'), RW: await can(u.id, 'english') }, all: Todo[] = [];
  const v = await vocabStats(u.id), perDay = budget <= 15 ? 10 : 20;
  if (v.due) all.push({ kind: 'due', title: `${Math.min(v.due, perDay)} ta kartani takrorlash`, why: v.due > perDay ? `Jami ${v.due} ta. Qolgani keyingi kunlarga bo‘lindi` : 'Muddati bugun', minutes: Math.max(3, Math.round(Math.min(v.due, perDay) * 0.4)), href: `/lugat/mashq?list=due&count=${Math.min(v.due, perDay)}` });
  for (const a of (await myAssignments(u.id)).filter((a) => a.open && !a.done).slice(0, 2)) all.push({ kind: 'assign', title: a.title, why: `${a.group}, muddat ${dayKey(a.dueAt, u.timezone)}`, minutes: 15, href: '/topshiriqlar' });
  const errs = await db.reviewDue.count({ where: { userId: u.id, resolvedAt: null, dueAt: { lte: now() } } }); if (errs) all.push({ kind: 'error', title: `${Math.min(errs, 5)} ta xatoni qayta ishlash`, why: errs > 5 ? `Jami ${errs} ta, har kuni 5 tadan` : 'Takrorlash muddati keldi', minutes: 10, href: '/xatolar' });
  const ls = (await lessonRefs()).filter((l) => secs.includes(l.section) && (l.isFree || caps[l.section])).sort((a, b) => a.position - b.position), fin = new Set((await db.lessonProgress.findMany({ where: { userId: u.id, finishedAt: { not: null } } })).map((x) => x.lessonId));
  const ms = (await db.mastery.findMany({ where: { userId: u.id } })).filter((m) => m.total >= 3 && m.correct / m.total < 0.7 && ls.some((l) => l.skill === m.skillCode)).sort((a, b) => a.correct / a.total - b.correct / b.total);
  if (ms[0]) all.push({ kind: 'weak', title: `Zaif ko‘nikma: ${SKILLS.find((s) => s[0] === ms[0].skillCode)![3]}`, why: `${ms[0].correct}/${ms[0].total} to‘g‘ri`, minutes: 10, href: `/test?skill=${ms[0].skillCode}&count=5` });
  const d = await lastDiag(u.id), gaps = d?.result.gaps ?? [], next = ls.filter((l) => !fin.has(l.id)).sort((a, b) => Number(gaps.includes(b.skill)) - Number(gaps.includes(a.skill)))[0];
  if (!d) all.push({ kind: 'diag', title: track === 'MATH' ? 'Math diagnostikasi: 16 savol' : 'Diagnostika: 20 savol', why: 'Rejani aniqlashtiradi', minutes: 25, href: track === 'MATH' ? '/diagnostika?yol=math' : '/diagnostika' });
  if (next) all.push({ kind: 'lesson', title: next.title, why: gaps.includes(next.skill) ? 'Diagnostikadagi bo‘shliq' : 'Navbatdagi dars', minutes: budget <= 30 ? 20 : 40, href: `/dars/${next.id}` });
  if (v.fresh) all.push({ kind: 'new', title: '5 ta yangi ibora', why: `${v.fresh} ta yangi karta qoldi`, minutes: 5, href: '/lugat/mashq?list=new&mode=card&count=5' });
  all.push({ kind: 'mix', title: 'Aralash mashq: 5 savol', why: 'Zaif joyga moslashadi', minutes: 10, href: '/test?adaptive=1&count=5' });
  const tasks: Todo[] = []; let t = 0; for (const x of all) if (t + x.minutes <= budget || (!tasks.length && x)) { tasks.push(x); t += x.minutes; }
  const since = new Date(now().getTime() - DAY), done = await db.testAnswer.count({ where: { test: { userId: u.id }, at: { gte: since } } });
  return { tasks, later: all.length - tasks.length, budget, done };
}
export async function badges(userId: string) {
  const days = new Set((await db.testAnswer.findMany({ where: { test: { userId } }, select: { at: true } })).map((a) => dayKey(a.at))), v = await vocabStats(userId), l = await db.lessonProgress.count({ where: { userId, finishedAt: { not: null } } }), t = await db.practiceTest.count({ where: { userId, status: 'DONE' } });
  let streak = 0; for (let d = now(); days.has(dayKey(d)) || (streak === 0 && days.has(dayKey(new Date(d.getTime() - DAY)))); d = new Date(d.getTime() - DAY)) { if (days.has(dayKey(d))) streak++; }
  return { streak, month: [...days].filter((x) => x.startsWith(dayKey(now()).slice(0, 7))).length, list: [['Birinchi dars', l >= 1], ['10 ta test', t >= 10], ['7 kun ketma-ket', streak >= 7], ['10 ibora o‘zlashtirildi', v.mastered >= 10]] as [string, boolean][] };
}
// ---- Musobaqa ----
export async function weekly() {
  const day = dayKey(now()), wd = new Date(day + 'T00:00:00Z').getUTCDay(), start = new Date(new Date(day + 'T00:00:00+05:00').getTime() - ((wd + 6) % 7) * DAY), id = `hafta-${dayKey(start)}`;
  const old = await db.contest.findUnique({ where: { id } }); if (old) return old;
  // Bepul olimpiada: hamma ko‘ra oladigan bankdan, haftaga bog‘langan urug' bilan
  const free = (await db.lesson.findMany({ where: { isFree: true, ...visible() } })).map((l) => l.skillCode), seed = Number(dayKey(start).replace(/-/g, '')), r = rng(seed), qs = await db.questionVersion.findMany({ where: { isCurrent: true, skillCode: { in: free }, question: { bank: { in: ['LESSON', 'REVIEW'] }, ownerId: null }, ...visible() }, include: { choices: true, question: true }, orderBy: { questionId: 'asc' } });
  await db.contest.createMany({ data: [{ id, kind: 'WEEKLY', title: `Haftalik olimpiada, ${dayKey(start)}`, items: shuffle(qs, r).slice(0, 10).map((q) => qItem(q, r)), startsAt: start, endsAt: new Date(start.getTime() + 7 * DAY) }], skipDuplicates: true });
  return db.contest.findUniqueOrThrow({ where: { id } });
}
export async function friendTest(u: CurrentUser, kind: 'VOCAB' | 'QUESTIONS') {
  const seed = Math.floor(Math.random() * 2 ** 31), r = rng(seed); let items: Item[];
  if (kind === 'VOCAB') { const all = (await openCards(u.id)).filter((c) => c.isFree); items = vocabItems(shuffle(all, r).slice(0, 10), all, 'en2uz', seed); }
  else { const free = (await db.lesson.findMany({ where: { isFree: true } })).map((l) => l.skillCode); items = shuffle(await qpool(u.id, { skills: free }), r).slice(0, 5).map((q) => qItem(q, r)); }
  return { id: (await db.contest.create({ data: { ownerId: u.id, kind: 'FRIEND', title: `${u.alias ?? 'Do‘stim'} bilan bir xil test`, items, startsAt: now(), endsAt: new Date(now().getTime() + 2 * DAY) } })).id };
}
export async function enter(userId: string, id: string) {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM "Contest" WHERE id = ${id} FOR UPDATE`;
    const c = await tx.contest.findUnique({ where: { id }, include: { tests: { where: { userId } } } }); if (!c) throw notFound();
    if (c.tests[0]) return { id: c.tests[0].id }; if (c.startsAt > now() || c.endsAt <= now()) throw bad('Musobaqa yopiq', 'CLOSED');
    const items = c.items as unknown as Item[], end = new Date(Math.min(c.endsAt.getTime(), now().getTime() + 30 * 60000));
    return { id: (await tx.practiceTest.create({ data: { userId, source: items[0].k === 'c' ? 'VOCAB' : 'QUESTIONS', mode: 'contest', title: c.title, seed: 0, config: { reveal: 'end', count: items.length }, items: c.items as object[], contestId: id, startedAt: now(), deadlineAt: end } })).id };
  });
}
export async function board(id: string, region?: string) {
  const c = await db.contest.findUnique({ where: { id }, include: { tests: { where: { status: 'DONE' }, include: { answers: true, assignment: true, contest: true, user: { select: { alias: true, showRank: true, region: true } } } } } }); if (!c) throw notFound();
  const over = c.endsAt <= now();
  // Faqat rozilik bergan va taxallus tanlaganlar; natija yakundan keyin
  return { c, over, rows: over ? c.tests.filter((t) => t.user.showRank && t.user.alias && (!region || t.user.region === region)).map((t) => { const s = summary(t); return { alias: t.user.alias!, region: t.user.region, correct: s.correct ?? 0, total: s.total, sec: Math.round(s.timeMs / 1000) }; }).sort((a, b) => b.correct - a.correct || a.sec - b.sec).slice(0, 50) : [], joined: c.tests.length };
}
export async function certificate(u: CurrentUser, course: string) {
  if (u.isGuest || !u.name) throw bad('Sertifikat uchun ismli hisob kerak', 'NEED_ACCOUNT');
  const ls = await db.lesson.findMany({ where: { courseId: course, ...visible() } }), fin = await db.lessonProgress.count({ where: { userId: u.id, lessonId: { in: ls.map((l) => l.id) }, finishedAt: { not: null }, score: { gte: 0.8 } } });
  if (!ls.length || fin < ls.length) throw bad(`Barcha darslarni 80% bilan tugating: ${fin} / ${ls.length}`, 'INCOMPLETE');
  const old = await db.certificate.findUnique({ where: { userId_course: { userId: u.id, course } } }); return { code: old?.code ?? (await db.certificate.create({ data: { code: randomBytes(9).toString('base64url'), userId: u.id, course } })).code };
}
