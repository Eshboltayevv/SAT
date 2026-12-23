import { db, type Tx } from '../lib/db';
import { addDays, dayKey, findTerms, graded, MASTERED, norm, now, selfRated } from '../lib/srs';
import { visible } from './content';
import { can } from './access';
import { bad, forbidden, notFound } from './http';

export type CardRow = NonNullable<Awaited<ReturnType<typeof db.card.findFirst>>>;
export const cardPublic = (c: CardRow) => ({ id: c.id, term: c.term, uz: c.uz, sense: c.sense, formula: c.formula, say: c.say, exampleEn: c.exampleEn, exampleUz: c.exampleUz, solution: c.solution, mistake: c.mistake, topic: c.topic, lessonId: c.lessonId, isFree: c.isFree });
export async function tzOf(userId: string) { return (await db.user.findUniqueOrThrow({ where: { id: userId }, select: { timezone: true } })).timezone; }
export async function openCards(userId: string) {
  const full = await can(userId, 'vocab');
  return db.card.findMany({ where: { ...visible(), ...(full ? {} : { isFree: true }) }, orderBy: { position: 'asc' } });
}
export type Scope = { list?: 'all' | 'mine' | 'starred' | 'new' | 'wrong' | 'due'; topic?: string; q?: string; ids?: string[] };
export async function listCards(userId: string, s: Scope) {
  const cards = await openCards(userId), mine = new Map((await db.userCard.findMany({ where: { userId } })).map((u) => [u.cardId, u])), today = dayKey(now(), await tzOf(userId));
  const q = s.q ? norm(s.q) : '';
  return cards.map((c) => ({ c, u: mine.get(c.id) })).filter(({ c, u }) =>
    (!s.ids || s.ids.includes(c.id)) && (!s.topic || c.topic === s.topic) && (!q || norm(`${c.term} ${c.uz} ${(c.synonyms as string[]).join(' ')}`).includes(q)) &&
    ({ all: true, mine: !!u, starred: !!u?.starred, new: !u?.correct && !u?.wrong, wrong: u?.lastOk === false, due: !!u?.dueOn && u.dueOn <= today }[s.list ?? 'all']))
    .map(({ c, u }) => ({ ...cardPublic(c), my: u ? { starred: u.starred, stage: u.stage, dueOn: u.dueOn, due: !!u.dueOn && u.dueOn <= today, selfRating: u.selfRating, correct: u.correct, wrong: u.wrong, lastOk: u.lastOk } : null }));
}
async function openCard(userId: string, id: string) {
  const c = await db.card.findFirst({ where: { id, ...visible() } });
  if (!c) throw notFound();
  if (!c.isFree && !(await can(userId, 'vocab'))) throw forbidden('Bu karta Vocabulary Pro yoki SAT Math tarifida ochiladi', 'PAYWALL');
  return c;
}
export async function addCard(userId: string, cardId: string) {
  await openCard(userId, cardId);
  const today = dayKey(now(), await tzOf(userId));
  const r = await db.userCard.createMany({ data: [{ userId, cardId, dueOn: today }], skipDuplicates: true });
  return { added: r.count === 1 };
}
export async function starCard(userId: string, cardId: string, starred: boolean) {
  await openCard(userId, cardId);
  const today = dayKey(now(), await tzOf(userId));
  await db.userCard.upsert({ where: { userId_cardId: { userId, cardId } }, create: { userId, cardId, starred, dueOn: today }, update: { starred } });
}
export async function rateCard(userId: string, cardId: string, rating: 1 | 2 | 3) {
  await openCard(userId, cardId);
  const today = dayKey(now(), await tzOf(userId)), key = { userId_cardId: { userId, cardId } };
  const u = await db.userCard.upsert({ where: key, create: { userId, cardId }, update: {} });
  const n = selfRated(u, rating, today);
  await db.userCard.update({ where: key, data: { ...{ stage: n.stage, dueOn: n.dueOn, movedOn: n.movedOn }, selfRating: rating, selfAt: now() } });
  return { stage: n.stage, dueOn: n.dueOn };
}
export async function gradeCard(tx: Tx, userId: string, cardId: string, ok: boolean, tz: string, independent: boolean) {
  const key = { userId_cardId: { userId, cardId } };
  await tx.userCard.createMany({ data: [{ userId, cardId }], skipDuplicates: true });
  await tx.$queryRaw`SELECT 1 FROM "UserCard" WHERE "userId" = ${userId} AND "cardId" = ${cardId} FOR UPDATE`;
  const u = await tx.userCard.findUniqueOrThrow({ where: key }), n = graded(u, ok, dayKey(now(), tz), independent);
  await tx.userCard.update({ where: key, data: { stage: n.stage, dueOn: n.dueOn, movedOn: n.movedOn, lastOk: ok, ...(ok ? { correct: { increment: 1 } } : { wrong: { increment: 1 } }) } });
}
export async function vocabStats(userId: string) {
  const rows = await db.userCard.findMany({ where: { userId } }), today = dayKey(now(), await tzOf(userId)), total = (await openCards(userId)).length;
  const seen = rows.filter((r) => r.correct + r.wrong > 0);
  return { total, saved: rows.length, fresh: Math.max(0, total - seen.length), learning: seen.filter((r) => r.stage < MASTERED).length, mastered: rows.filter((r) => r.stage >= MASTERED).length, due: rows.filter((r) => r.dueOn && r.dueOn <= today).length, wrong: rows.filter((r) => r.lastOk === false).length };
}
export async function termsIn(userId: string, texts: string[]) {
  const cards = await openCards(userId), ids = new Set(texts.flatMap((t) => findTerms(t, cards).map((m) => m.card.id)));
  return cards.filter((c) => ids.has(c.id));
}
export async function addMany(userId: string, ids: string[]) { let n = 0; for (const id of ids.slice(0, 100)) if ((await addCard(userId, id)).added) n++; return n; }
export { addDays, bad };
