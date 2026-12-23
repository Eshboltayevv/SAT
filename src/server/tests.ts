// Yagona random test generatori: lug‘at, Math mashqi, bob, topshiriq, musobaqa va PDF shu yerdan savol oladi.
import { randomInt } from 'node:crypto';
import { db, type Tx } from '../lib/db';
import { SKILLS } from '../lib/domain';
import { grade, validateSpr, type AnswerKey } from '../lib/spr';
import { norm, normEn, now, rng, shuffle } from '../lib/srs';
import { can, sectionCap } from './access';
import { explained, publicQuestion, visible, type Explained, type PublicQuestion } from './content';
import { addError, bumpMastery } from './learn';
import { gradeCard, listCards, openCards, tzOf, type CardRow, type Scope } from './vocab';
import { ApiError, bad, notFound } from './http';
import { track } from './auth';

export const MODES = ['card', 'en2uz', 'uz2en', 'type', 'listen', 'formula', 'mix', 'wrong', 'timed', 'match'] as const;
export type Mode = (typeof MODES)[number];
export type QItem = { k: 'q'; v: string; order: string[] };
export type CItem = { k: 'c'; c: string; m: 'en2uz' | 'uz2en' | 'type' | 'listen' | 'formula'; prompt: string; note?: string; say?: string; options: { id: string; text: string }[]; acc?: string[]; repeat?: boolean; group?: number };
export type Item = QItem | CItem;
export type Filter = { section?: string; skills?: string[]; domain?: string; difficulty?: number; type?: 'MC' | 'SPR'; onlyNew?: boolean; flagged?: boolean; wrongOnly?: boolean; own?: boolean; ids?: string[]; exclude?: string[] };
type Cfg = { reveal: 'now' | 'end'; count: number; filter?: Filter; adaptive?: boolean; repeat?: boolean };
const meaning = (c: CardRow) => [c.uz, ...(c.synonyms as string[])].flatMap((x) => x.split(',')).map(norm);
const overlap = (a: CardRow, b: CardRow) => { const s = new Set(meaning(a)); return meaning(b).some((x) => s.has(x)); };
const title = (c: CardRow) => c.term;

export function cardItem(c: CardRow, m: CItem['m'], all: CardRow[], r: () => number): CItem {
  const note = all.some((x) => x.id !== c.id && x.term === c.term) ? c.sense : undefined;
  const near = all.filter((x) => x.id !== c.id && x.term !== c.term && !overlap(c, x) && !(c.opposites as string[]).includes(x.id));
  const opp = all.filter((x) => (c.opposites as string[]).includes(x.id) && x.term !== c.term && !overlap(c, x));
  const uniq = (xs: CardRow[], f: (x: CardRow) => string) => xs.filter((x, i) => f(x) !== f(c) && xs.findIndex((y) => f(y) === f(x)) === i);
  const pick = (f: (x: CardRow) => string) => { const pool = uniq([...shuffle(opp, r).slice(0, 1), ...shuffle(near.filter((x) => x.topic === c.topic), r), ...shuffle(near.filter((x) => x.topic !== c.topic), r)], f).slice(0, 3); return shuffle([c, ...pool], r).map((x) => ({ id: x.id, text: f(x) })); };
  if (m === 'uz2en') return { k: 'c', c: c.id, m, prompt: c.uz, note: c.formula, options: pick(title) };
  if (m === 'type') return { k: 'c', c: c.id, m, prompt: c.uz, note: c.formula, options: [], acc: [c, ...all.filter((x) => x.id !== c.id && norm(x.uz) === norm(c.uz) && !(c.opposites as string[]).includes(x.id))].flatMap((x) => [x.term, ...x.term.split(' / ')]).map(normEn) };
  if (m === 'formula') return { k: 'c', c: c.id, m, prompt: c.term, note: note ?? c.uz, options: pick((x) => x.formula) };
  return { k: 'c', c: c.id, m, prompt: m === 'listen' ? '' : c.term, note: m === 'listen' ? undefined : note, say: c.say, options: pick((x) => x.uz) };
}
export function vocabItems(cards: CardRow[], all: CardRow[], mode: Mode, seed: number): CItem[] {
  const r = rng(seed), xs = shuffle(cards, r), kinds: CItem['m'][] = ['en2uz', 'uz2en', 'formula', 'type'];
  if (mode !== 'match') return xs.map((c) => cardItem(c, mode === 'mix' || mode === 'wrong' ? kinds[Math.floor(r() * 4)] : mode === 'timed' || mode === 'card' ? 'en2uz' : mode, all, r));
  const out: CItem[] = []; // 5 tadan juftlar: bir guruhda ma’nosi takrorlanmaydi
  const left = [...xs];
  for (let g = 0; left.length; g++) {
    const set: CardRow[] = [];
    for (let i = 0; i < left.length && set.length < 5;) if (set.some((x) => overlap(x, left[i]) || x.uz === left[i].uz || x.term === left[i].term)) i++; else set.push(left.splice(i, 1)[0]);
    const options = shuffle(set, r).map((x) => ({ id: x.id, text: x.uz }));
    out.push(...set.map((c): CItem => ({ k: 'c', c: c.id, m: 'en2uz', prompt: c.term, options, group: g })));
  }
  return out;
}

const full = { choices: true, question: true } as const;
type QV = Awaited<ReturnType<typeof qpool>>[number];
export async function qpool(userId: string, f: Filter) {
  const owned = f.own ? { ownerId: userId, bank: 'TEACHER' } : { ownerId: null, bank: { in: ['LESSON', 'REVIEW'] } }; // imtihon va diagnostika banki hech qachon tushmaydi
  let qs = await db.questionVersion.findMany({ where: { isCurrent: true, question: owned, ...(f.own ? { status: { not: 'RETIRED' } } : visible()), ...(f.section ? { section: f.section } : {}), ...(f.skills?.length ? { skillCode: { in: f.skills } } : {}), ...(f.domain ? { domain: f.domain } : {}), ...(f.difficulty ? { difficulty: f.difficulty } : {}), ...(f.type ? { type: f.type } : {}), ...(f.ids ? { id: { in: f.ids } } : {}) }, include: full, orderBy: { questionId: 'asc' } });
  if (f.ids) { const got = new Set(qs.map((q) => q.id)); if (f.ids.some((i) => !got.has(i))) qs = qs.concat(await db.questionVersion.findMany({ where: { id: { in: f.ids.filter((i) => !got.has(i)) }, question: { bank: { in: ['LESSON', 'REVIEW'] }, ownerId: null } }, include: full })); }
  if (!f.own) { const free = new Set((await db.lesson.findMany({ where: { isFree: true } })).map((l) => l.skillCode)), caps = { MATH: await can(userId, 'math'), RW: await can(userId, 'english') }; qs = qs.filter((q) => free.has(q.skillCode) || caps[q.section as 'MATH']); }
  const need = f.onlyNew || f.flagged || f.wrongOnly;
  if (need) {
    const seen = new Map<string, { ok: boolean | null; flag: boolean }>();
    for (const r of await db.response.findMany({ where: { attempt: { userId } }, include: { version: { select: { questionId: true } } }, orderBy: { savedAt: 'asc' } })) seen.set(r.version.questionId, { ok: r.isCorrect, flag: r.flagged });
    const ta = await db.testAnswer.findMany({ where: { test: { userId }, versionId: { not: null } }, orderBy: { at: 'asc' } });
    const idOf = new Map((await db.questionVersion.findMany({ where: { id: { in: ta.map((t) => t.versionId!) } }, select: { id: true, questionId: true } })).map((v) => [v.id, v.questionId]));
    for (const t of ta) seen.set(idOf.get(t.versionId!)!, { ok: t.isCorrect, flag: t.flagged });
    qs = qs.filter((q) => { const s = seen.get(q.questionId); return (!f.onlyNew || !s) && (!f.flagged || s?.flag) && (!f.wrongOnly || s?.ok === false); });
  }
  const fam = new Set(f.exclude ?? []), ids = new Set<string>();
  return qs.filter((q) => { const k = q.question.family ?? q.questionId; if (fam.has(k) || ids.has(q.id)) return false; fam.add(k); ids.add(q.id); return true; });
}
export const qItem = (q: QV, r: () => number): QItem => ({ k: 'q', v: q.id, order: q.type === 'MC' ? shuffle(q.choices.map((c) => c.label).sort(), r) : [] });

export type NewTest = { source: 'VOCAB' | 'QUESTIONS'; mode?: Mode; scope?: Scope; filter?: Filter; count: number; seconds?: number; reveal?: 'now' | 'end'; adaptive?: boolean; accept?: boolean; title?: string; seed?: number };
export async function available(userId: string, o: NewTest) { return o.source === 'VOCAB' ? (await listCards(userId, { ...o.scope, ...(o.mode === 'wrong' ? { list: 'wrong' as const } : {}) })).length : (await qpool(userId, o.filter ?? {})).length; }
export async function createTest(userId: string, o: NewTest) {
  const seed = o.seed ?? randomInt(1, 2 ** 31 - 1), r = rng(seed);
  let items: Item[], have: number;
  if (o.source === 'VOCAB') {
    const ids = new Set((await listCards(userId, { ...o.scope, ...(o.mode === 'wrong' ? { list: 'wrong' as const } : {}) })).map((c) => c.id)), all = await openCards(userId), pool = all.filter((c) => ids.has(c.id));
    have = pool.length; items = vocabItems(shuffle(pool, r).slice(0, o.count), all, o.mode ?? 'mix', seed);
  } else {
    const pool = shuffle(await qpool(userId, o.filter ?? {}), r); have = pool.length;
    items = (o.adaptive ? await adaptivePick(userId, pool, [], []) : pool.slice(0, o.count)).map((q) => qItem(q, r));
  }
  if (!have) throw new ApiError(409, 'EMPTY', 'Bu filtrga mos savol yo‘q', { available: 0 });
  if (have < o.count && !o.accept) throw new ApiError(409, 'SHORTAGE', `So‘ralgan ${o.count} tadan ${have} tasi topildi`, { available: have });
  const count = Math.min(o.count, have), cfg: Cfg = { reveal: o.reveal ?? 'now', count, filter: o.filter, adaptive: o.adaptive, repeat: o.source === 'VOCAB' && o.mode !== 'timed' && o.mode !== 'match' && (o.reveal ?? 'now') === 'now' };
  const secs = o.seconds ?? (o.mode === 'timed' ? count * 8 : 0);
  const t = await db.practiceTest.create({ data: { userId, source: o.source, mode: o.mode ?? (o.adaptive ? 'adaptive' : 'random'), title: o.title ?? (o.source === 'VOCAB' ? 'Lug‘at testi' : 'Random test'), seed, config: cfg, items, startedAt: now(), deadlineAt: secs ? new Date(now().getTime() + secs * 1000) : null } });
  await track(userId, 'test_start');
  return { id: t.id, count };
}
async function adaptivePick(userId: string, pool: QV[], used: string[], hist: { skill: string; diff: number; ok: boolean }[]) {
  const m = new Map((await db.mastery.findMany({ where: { userId } })).map((x) => [x.skillCode, x.correct / Math.max(1, x.total)]));
  const last = hist.at(-1), target = last ? Math.min(3, Math.max(1, last.diff + (last.ok ? 1 : -1))) : 2;
  return pool.filter((q) => !used.includes(q.id)).map((q) => ({ q, s: Math.abs(q.difficulty - target) * 2 + (m.get(q.skillCode) ?? 0.5) + (last && !last.ok && q.skillCode === last.skill ? -0.6 : 0) })).sort((a, b) => a.s - b.s).slice(0, 1).map((x) => x.q);
}

const L = 'ABCD';
export const relabel = <T extends PublicQuestion>(q: T, order: string[]): T => ({ ...q, choices: order.map((o, i) => ({ label: L[i], text: q.choices.find((c) => c.label === o)!.text })) });
export function relabelExplained(e: Explained, order: string[]): Explained {
  if (!order.length) return e;
  return { ...relabel(e, order), answer: { label: L[order.indexOf(e.answer.label!)] }, whys: Object.fromEntries(order.map((o, i) => [L[i], e.whys[o]])) };
}
type T = Awaited<ReturnType<typeof own>>;
async function own(userId: string, id: string, c: Pick<Tx, 'practiceTest'> = db) {
  const t = await c.practiceTest.findFirst({ where: { id, userId }, include: { answers: { orderBy: { idx: 'asc' } }, assignment: true, contest: true } });
  if (!t) throw notFound();
  return t;
}
// Kalit qachon ochiladi: oddiy mashq — tanlovga ko‘ra; topshiriq — o‘qituvchi qoidasi; musobaqa — yakundan keyin
export function revealed(t: { status: string; config: unknown; assignment: { reveal: string; dueAt: Date } | null; contest: { endsAt: Date } | null }, perAnswer = false) {
  if (t.contest) return t.status === 'DONE' && t.contest.endsAt <= now();
  if (t.assignment) return t.status === 'DONE' && (t.assignment.reveal === 'AFTER_SUBMIT' || (t.assignment.reveal === 'AFTER_DUE' && t.assignment.dueAt <= now()));
  return t.status === 'DONE' || (perAnswer && (t.config as Cfg).reveal === 'now');
}
async function versions(items: Item[]) { return new Map((await db.questionVersion.findMany({ where: { id: { in: items.flatMap((i) => (i.k === 'q' ? [i.v] : [])) } }, include: full })).map((v) => [v.id, v])); }
export function pubCard(i: CItem) { return { kind: 'c' as const, m: i.m, prompt: i.prompt, note: i.note, say: i.say, options: i.options, repeat: !!i.repeat, group: i.group }; }
const cardAnswer = (i: CItem, card?: CardRow) => ({ answer: i.c, term: card?.term ?? i.prompt, uz: card?.uz ?? '', formula: card?.formula ?? '', exampleEn: card?.exampleEn ?? '', exampleUz: card?.exampleUz ?? '', solution: card?.solution ?? '', mistake: card?.mistake ?? '' });
export const show = (i: Item, raw: string | null) => (raw && i.k === 'q' && i.order.length ? L[i.order.indexOf(raw)] : raw);

export async function testView(userId: string, id: string) {
  let t = await own(userId, id);
  if (t.status === 'OPEN' && t.deadlineAt && t.deadlineAt < now()) { await finishTest(userId, id); t = await own(userId, id); }
  const items = t.items as unknown as Item[], vs = await versions(items), rev = revealed(t), per = revealed(t, true), hide = !!t.assignment || !!t.contest;
  const cards = new Map((await db.card.findMany({ where: { id: { in: items.flatMap((i) => (i.k === 'c' ? [i.c] : [])) } } })).map((c) => [c.id, c]));
  const as = new Map(t.answers.map((a) => [a.idx, a]));
  return {
    id: t.id, title: t.title, source: t.source, mode: t.mode, status: t.status, reveal: (t.config as Cfg).reveal, count: (t.config as Cfg).count, now: now().getTime(), deadlineAt: t.deadlineAt?.getTime() ?? null, assigned: hide, isLate: t.isLate,
    revealed: rev, contestEnds: t.contest?.endsAt.toISOString() ?? null, dueAt: t.assignment?.dueAt.toISOString() ?? null,
    items: items.map((i, idx) => {
      const a = as.get(idx), open = a ? rev || per : rev;
      const base = i.k === 'q' ? { kind: 'q' as const, q: relabelIf(publicQuestion(vs.get(i.v)!, !hide), i.order) } : pubCard(i);
      return { ...base, idx, my: a ? { raw: show(i, a.raw), correct: open ? a.isCorrect : null, helped: a.helped, flagged: a.flagged, cause: a.cause, timeMs: a.timeMs } : null, key: open ? (i.k === 'q' ? { q: relabelExplained(explained(vs.get(i.v)!), i.order), rawId: a?.raw ?? null } : { card: cardAnswer(i, cards.get(i.c)) }) : null };
    }),
    result: t.status === 'DONE' ? summary(t) : null,
  };
}
export type TestView = Awaited<ReturnType<typeof testView>>;
const relabelIf = (q: PublicQuestion, order: string[]) => (order.length ? relabel(q, order) : q);
export function summary(t: Pick<T, 'answers' | 'items' | 'assignment' | 'contest' | 'status' | 'config'>) {
  const items = t.items as unknown as Item[], main = items.flatMap((i, idx) => (i.k === 'c' && i.repeat ? [] : [idx])), as = t.answers.filter((a) => main.includes(a.idx));
  const ok = as.filter((a) => a.isCorrect).length, wrong = as.filter((a) => a.isCorrect === false).length, hid = !revealed(t) && !!t.contest;
  return { total: main.length, correct: hid ? null : ok, wrong: hid ? null : wrong, blank: main.length - ok - wrong, helped: as.filter((a) => a.helped).length, timeMs: as.reduce((s, a) => s + a.timeMs, 0), noAudio: as.filter((a) => a.raw === 'NOAUDIO').length };
}
function gradeItem(i: Item, raw: string | null, v?: QV): boolean | null {
  if (raw === null || raw === 'NOAUDIO') return null;
  if (i.k === 'q') return grade(v!.type, raw, v!.answer as AnswerKey);
  return i.m === 'type' ? i.acc!.includes(normEn(raw)) : raw === i.c;
}
async function effects(tx: Tx, userId: string, i: Item, ok: boolean | null, raw: string | null, helped: boolean, tz: string, v?: QV) {
  if (ok === null) return;
  if (i.k === 'c') { if (!i.repeat) await gradeCard(tx, userId, i.c, ok, tz, !helped); return; }
  if (v!.question.ownerId) return; // o‘qituvchining shaxsiy savoli umumiy ko‘nikma statistikasiga kirmaydi
  await bumpMastery(tx, userId, v!.skillCode, ok && !helped);
  if (!ok) await addError(tx, userId, v!, 'test', raw);
}
export type AnswerIn = { idx: number; raw: string | null; timeMs: number; confidence?: number; helped?: boolean; flagged?: boolean; mid: string; channel?: string };
export async function answerTest(userId: string, id: string, b: AnswerIn) {
  const tz = await tzOf(userId);
  const saved = await db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM "PracticeTest" WHERE id = ${id} AND "userId" = ${userId} FOR UPDATE`;
    const t = await own(userId, id, tx), items = t.items as unknown as Item[], i = items[b.idx], cfg = t.config as Cfg;
    if (!i) throw bad('Savol topilmadi');
    const old = t.answers.find((a) => a.idx === b.idx);
    if (old?.mutationId === b.mid) return; // o‘sha javob qayta yuborilgan
    if (t.status !== 'OPEN' || (t.deadlineAt && t.deadlineAt.getTime() + 2000 < now().getTime())) throw new ApiError(409, 'CLOSED', 'Test yakunlangan, javob qabul qilinmadi');
    const instant = cfg.reveal === 'now' && !t.assignment && !t.contest;
    if (old && instant) return; // darhol yechim ochilgan: birinchi javob hisobda qoladi
    const v = i.k === 'q' ? await tx.questionVersion.findUniqueOrThrow({ where: { id: i.v }, include: full }) : undefined;
    let raw = b.raw?.trim() || null;
    if (raw && raw !== 'NOAUDIO') {
      if (i.k === 'q' && v!.type === 'MC') { const k = L.indexOf(raw); if (raw.length !== 1 || k < 0 || !i.order[k]) throw bad('Variant noto‘g‘ri'); raw = i.order[k]; }
      else if (i.k === 'q') { const e = validateSpr(raw); if (e) throw new ApiError(422, 'SPR_FORMAT', e); }
      else if (i.m !== 'type' && !i.options.some((o) => o.id === raw)) throw bad('Variant noto‘g‘ri');
    }
    if (raw === 'NOAUDIO' && !(i.k === 'c' && i.m === 'listen')) throw bad('Javob noto‘g‘ri');
    const ok = gradeItem(i, raw, v), helped = !!old?.helped || !!b.helped;
    let isNew = true;
    if (i.k === 'q') isNew = !(await tx.testAnswer.findFirst({ where: { versionId: i.v, test: { userId, id: { not: id } } } })) && !(await tx.response.findFirst({ where: { versionId: i.v, attempt: { userId } } }));
    const data = { raw, isCorrect: ok, confidence: b.confidence, timeMs: b.timeMs, helped, flagged: !!b.flagged, isNew, mutationId: b.mid, channel: b.channel ?? 'web', at: now() };
    await tx.testAnswer.upsert({ where: { testId_idx: { testId: id, idx: b.idx } }, create: { testId: id, idx: b.idx, versionId: i.k === 'q' ? i.v : null, cardId: i.k === 'c' ? i.c : null, ...data }, update: data });
    if (!instant) return;
    await effects(tx, userId, i, ok, raw, helped, tz, v);
    let next = items;
    if (ok === false && i.k === 'c' && cfg.repeat && !i.repeat) next = [...items, { ...i, repeat: true }]; // shu sessiyada boshqa savollardan keyin yana bir marta
    if (cfg.adaptive && items.length < cfg.count) {
      const got = [...t.answers, { idx: b.idx, isCorrect: ok }], all = await tx.questionVersion.findMany({ where: { id: { in: items.flatMap((x) => (x.k === 'q' ? [x.v] : [])) } } });
      const hist = got.map((a) => { const q = all.find((x) => x.id === (items[a.idx] as QItem).v)!; return { skill: q.skillCode, diff: q.difficulty, ok: a.isCorrect === true }; });
      const pick = await adaptivePick(userId, await qpool(userId, cfg.filter ?? {}), items.map((x) => (x as QItem).v), hist);
      if (pick[0]) next = [...items, qItem(pick[0], rng(t.seed + items.length))];
    }
    if (next !== items) await tx.practiceTest.update({ where: { id }, data: { items: next } });
  }, { timeout: 15000 });
  void saved;
  return testView(userId, id);
}
export async function finishTest(userId: string, id: string) {
  const tz = await tzOf(userId);
  await db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM "PracticeTest" WHERE id = ${id} AND "userId" = ${userId} FOR UPDATE`;
    const t = await own(userId, id, tx);
    if (t.status !== 'OPEN') return;
    const items = t.items as unknown as Item[];
    if ((t.config as Cfg).reveal === 'end' || t.assignment || t.contest) for (const a of t.answers) { const i = items[a.idx]; await effects(tx, userId, i, a.isCorrect, a.raw, a.helped, tz, i.k === 'q' ? await tx.questionVersion.findUniqueOrThrow({ where: { id: i.v }, include: full }) : undefined); }
    await tx.practiceTest.update({ where: { id }, data: { status: 'DONE', finishedAt: now(), isLate: !!t.assignment && now() > t.assignment.dueAt } });
  }, { timeout: 30000 });
  await track(userId, 'test_finish');
  return testView(userId, id);
}
export async function setTestCause(userId: string, id: string, idx: number, cause: string) {
  await own(userId, id);
  await db.testAnswer.updateMany({ where: { testId: id, idx, isCorrect: false }, data: { cause } });
}
// Yakundan keyingi amallar. Eski urinish o‘zgarmaydi, har doim yangi test ochiladi.
export async function followUp(userId: string, id: string, kind: 'wrong' | 'similar') {
  const t = await own(userId, id);
  if (!revealed(t)) throw new ApiError(403, 'HIDDEN', 'Yechimlar hali ochilmagan');
  const items = t.items as unknown as Item[], bad_ = t.answers.filter((a) => a.isCorrect === false && !(items[a.idx].k === 'c' && (items[a.idx] as CItem).repeat));
  if (!bad_.length) throw bad('Bu testda xato yo‘q');
  if (t.source === 'VOCAB') return createTest(userId, { source: 'VOCAB', mode: 'mix', scope: kind === 'wrong' ? { ids: bad_.map((a) => a.cardId!) } : { topic: (await db.card.findUnique({ where: { id: bad_[0].cardId! } }))?.topic, list: 'new' }, count: kind === 'wrong' ? bad_.length : 5, accept: true, title: kind === 'wrong' ? 'Xatolarni qayta ishlash' : 'Shu mavzudan yangi iboralar' });
  const vs = await db.questionVersion.findMany({ where: { id: { in: bad_.map((a) => a.versionId!) } } });
  return createTest(userId, { source: 'QUESTIONS', filter: kind === 'wrong' ? { ids: vs.map((v) => v.id), own: !!t.assignment && false } : { skills: [...new Set(vs.map((v) => v.skillCode))], onlyNew: true }, count: kind === 'wrong' ? vs.length : 5, accept: true, title: kind === 'wrong' ? 'Xatolarni qayta ishlash' : 'O‘xshash yangi savollar' });
}
export const skillsOf = (section: string) => SKILLS.filter((s) => s[1] === section).map((s) => s[0]);
export { sectionCap };
