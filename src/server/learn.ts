import { db, type Tx } from '../lib/db';
import { DAY, SKILLS, type Section } from '../lib/domain';
import { analyze, nextReview, type DiagResult, type LessonRef } from '../lib/plan';
import { grade, validateSpr, type AnswerKey } from '../lib/spr';
import { can, capsOf, sectionCap, skillCap } from './access';
import { canUseSkill, explained, publicQuestion, visible } from './content';
import { track } from './auth';
import { ApiError, bad, forbidden, notFound } from './http';

export async function lessonRefs(): Promise<LessonRef[]> {
  const ls = await db.lesson.findMany({ where: visible(), include: { course: true } });
  return ls.map((l) => ({ id: l.id, title: l.title, skill: l.skillCode, section: l.course.section as Section, position: l.position, isFree: l.isFree }));
}
export async function addError(tx: Tx, userId: string, v: { id: string; skillCode: string }, source: string, raw: string | null) {
  const dueAt = new Date(Date.now() + DAY);
  await tx.reviewDue.upsert({
    where: { userId_versionId: { userId, versionId: v.id } },
    create: { userId, versionId: v.id, skillCode: v.skillCode, source, raw, dueAt, seen: [v.id] },
    update: { stage: 0, dueAt, resolvedAt: null, raw },
  });
}
export async function bumpMastery(tx: Tx, userId: string, skillCode: string, correct: boolean) {
  const c = correct ? 1 : 0;
  await tx.mastery.upsert({
    where: { userId_skillCode: { userId, skillCode } },
    create: { userId, skillCode, correct: c, total: 1, lastSets: [] },
    update: { correct: { increment: c }, total: { increment: 1 }, updatedAt: new Date() },
  });
}
type SetRec = { ref: string; score: number; at: string };
async function pushSet(userId: string, skillCode: string, ref: string, score: number) {
  const m = await db.mastery.findUnique({ where: { userId_skillCode: { userId, skillCode } } });
  if (!m) return;
  const sets = [...(m.lastSets as SetRec[]).filter((s) => s.ref !== ref), { ref, score, at: new Date().toISOString() }].slice(-5);
  await db.mastery.update({ where: { userId_skillCode: { userId, skillCode } }, data: { lastSets: sets } });
}
// O‘tish mezoni: ikki alohida yangi to‘plamda kamida 80%
export const isMastered = (sets: unknown) => (sets as SetRec[]).slice(-2).filter((s) => s.score >= 0.8).length >= 2;

// ---------- Diagnostika ----------
const full = { choices: true } as const;
async function diagQuestions(slots: string[]) {
  const qs = await db.questionVersion.findMany({ where: { isCurrent: true, slot: { in: slots }, question: { bank: 'DIAGNOSTIC' }, ...visible() }, include: full, orderBy: { questionId: 'asc' } });
  // Juft masalalar yonma-yon turmasin: Math va RW navbatlashadi
  const m = qs.filter((q) => q.section === 'MATH'), r = qs.filter((q) => q.section === 'RW');
  return Array.from({ length: Math.max(m.length, r.length) }, (_, i) => [m[i], r[i]]).flat().filter(Boolean);
}
export async function diagState(userId: string, restart = false, track_ = 'COMPLETE') {
  let a = await db.attempt.findFirst({ where: { userId, kind: 'DIAGNOSTIC', ...(track_ === 'MATH' ? { refId: 'MATH' } : { refId: null }) }, orderBy: { startedAt: 'desc' } });
  if (!a || (restart && a.status === 'DONE')) {
    const qs = track_ === 'MATH' ? spread((await diagQuestions(['core', 'pair-uz', 'pair-en', 'math', 'math-pair-uz', 'math-pair-en'])).filter((q) => q.section === 'MATH')) : await diagQuestions(['core', 'pair-uz', 'pair-en']);
    if (!qs.length) throw new ApiError(503, 'NO_CONTENT', "Diagnostika savollari hali nashr qilinmagan");
    a = await db.attempt.create({ data: { userId, kind: 'DIAGNOSTIC', refId: track_ === 'MATH' ? 'MATH' : null, config: { items: qs.map((q) => q.id), extra: false } } });
    await track(userId, 'diag_start');
  }
  const cfg = a.config as { items: string[]; extra: boolean };
  const vs = await db.questionVersion.findMany({ where: { id: { in: cfg.items } }, include: full });
  const rs = await db.response.findMany({ where: { attemptId: a.id } });
  return {
    id: a.id, status: a.status, extra: cfg.extra,
    questions: cfg.items.map((id) => publicQuestion(vs.find((v) => v.id === id)!)),
    saved: Object.fromEntries(rs.map((r) => [r.versionId, { raw: r.raw, confidence: r.confidence }])),
  };
}
// Juft savollar yonma-yon tushmasin: UZ boshida, EN oxirida
const spread = <T extends { slot: string }>(qs: T[]) => { const w = (q: T) => (q.slot.endsWith('pair-uz') ? 0 : q.slot.endsWith('pair-en') ? 2 : 1); return [...qs].sort((a, b) => w(a) - w(b)); };
async function openDiag(userId: string) {
  const a = await db.attempt.findFirst({ where: { userId, kind: 'DIAGNOSTIC', status: 'OPEN' }, orderBy: { startedAt: 'desc' } });
  if (!a) throw new ApiError(409, 'CLOSED', 'Diagnostika yakunlangan');
  return a;
}
export async function diagSave(userId: string, b: { versionId: string; raw: string; confidence: number | null; timeMs: number }) {
  const a = await openDiag(userId);
  if (!(a.config as { items: string[] }).items.includes(b.versionId)) throw notFound();
  const data = { raw: b.raw, confidence: b.confidence, timeMs: b.timeMs, savedAt: new Date() };
  await db.response.upsert({ where: { attemptId_versionId: { attemptId: a.id, versionId: b.versionId } }, create: { attemptId: a.id, versionId: b.versionId, ...data }, update: data });
}
export async function diagSubmit(userId: string) {
  const a = await openDiag(userId);
  const cfg = a.config as { items: string[]; extra: boolean };
  const vs = await db.questionVersion.findMany({ where: { id: { in: cfg.items } } });
  const rs = await db.response.findMany({ where: { attemptId: a.id } });
  const lessons = await lessonRefs();
  const rows = vs.map((v) => {
    const r = rs.find((x) => x.versionId === v.id);
    return { v, skill: v.skillCode, section: v.section as Section, slot: v.slot, raw: r?.raw ?? null, confidence: r?.confidence ?? null, correct: grade(v.type, r?.raw, v.answer as AnswerKey) };
  });
  const result = analyze(rows, lessons, cfg.extra);
  await db.$transaction(async (tx) => {
    for (const r of rows) {
      const old = rs.find((x) => x.versionId === r.v.id);
      if (old?.isCorrect != null) continue; // qo‘shimcha savollardan keyingi ikkinchi yakunlash
      if (old) await tx.response.update({ where: { attemptId_versionId: { attemptId: a.id, versionId: r.v.id } }, data: { isCorrect: r.correct } });
      if (r.raw) await bumpMastery(tx, userId, r.skill, r.correct === true);
      if (r.correct === false) await addError(tx, userId, r.v, 'diagnostika', r.raw);
    }
    await tx.attempt.update({ where: { id: a.id }, data: { status: 'DONE', finishedAt: new Date(), result } });
  });
  await track(userId, cfg.extra ? 'diag_extra_finish' : 'diag_finish');
  return result;
}
export async function diagExtra(userId: string) {
  const a = await db.attempt.findFirst({ where: { userId, kind: 'DIAGNOSTIC', status: 'DONE' }, orderBy: { startedAt: 'desc' } });
  if (!a) throw notFound();
  const cfg = a.config as { items: string[]; extra: boolean };
  if (cfg.extra) throw bad("Qo‘shimcha savollar allaqachon berilgan");
  const extra = (await diagQuestions(['extra'])).filter((q) => a.refId !== 'MATH' || q.section === 'MATH');
  await db.attempt.update({ where: { id: a.id }, data: { status: 'OPEN', config: { items: [...cfg.items, ...extra.map((q) => q.id)], extra: true } } });
}
export async function lastDiag(userId: string) {
  const a = await db.attempt.findFirst({ where: { userId, kind: 'DIAGNOSTIC', status: 'DONE' }, orderBy: { finishedAt: 'desc' } });
  return a ? { at: a.finishedAt!, id: a.id, result: a.result as unknown as DiagResult } : null;
}

// ---------- Dars va mashq ----------
export async function practiceCheck(userId: string, b: { versionId: string; raw: string; confidence: number; timeMs: number; ref: string }) {
  const v = await db.questionVersion.findFirst({ where: { id: b.versionId, question: { bank: { in: ['LESSON', 'REVIEW'] } }, ...visible() }, include: full });
  if (!v) throw notFound(); // diagnostika va sinov savollari bu yo‘ldan ochilmaydi
  if (!(await canUseSkill(userId, v.skillCode))) throw forbidden('Bu mashq fan tarifida ochiladi', 'PAYWALL');
  if (v.type === 'SPR') { const e = validateSpr(b.raw); if (e) throw new ApiError(422, 'SPR_FORMAT', e); }
  else if (!v.choices.some((c) => c.label === b.raw)) throw bad("Variant noto‘g‘ri");
  const correct = grade(v.type, b.raw, v.answer as AnswerKey) === true;
  const out = await db.$transaction(async (tx) => {
    const a = (await tx.attempt.findFirst({ where: { userId, kind: 'PRACTICE', refId: b.ref, status: 'OPEN' } }))
      ?? (await tx.attempt.create({ data: { userId, kind: 'PRACTICE', refId: b.ref, config: {} } }));
    const old = await tx.response.findUnique({ where: { attemptId_versionId: { attemptId: a.id, versionId: v.id } } });
    if (old) return { first: false, correct: old.isCorrect === true, raw: old.raw }; // birinchi javob hisobda qoladi
    await tx.response.create({ data: { attemptId: a.id, versionId: v.id, raw: b.raw, isCorrect: correct, confidence: b.confidence, timeMs: b.timeMs } });
    await bumpMastery(tx, userId, v.skillCode, correct);
    if (!correct) await addError(tx, userId, v, b.ref, b.raw);
    return { first: true, correct, raw: b.raw };
  });
  return { ...out, q: explained(v) };
}
// Repetitor: faqat mashqda, tasdiqlangan yechimdan: ishora → qadam → izoh. Tashqi modelga hech narsa yuborilmaydi.
export async function tutorHint(userId: string, versionId: string, level: number) {
  const v = await db.questionVersion.findFirst({ where: { id: versionId, question: { bank: { in: ['LESSON', 'REVIEW'] } }, ...visible() } });
  if (!v) throw notFound();
  if (!(await canUseSkill(userId, v.skillCode))) throw forbidden('Bu mashq fan tarifida ochiladi', 'PAYWALL');
  return { text: (v.hints as string[])[level - 1], level };
}
export async function lessonOpen(userId: string, lessonId: string) {
  const l = await db.lesson.findFirst({ where: { id: lessonId, ...visible() } });
  if (!l) throw notFound();
  if (!l.isFree && !(await can(userId, skillCap(l.skillCode)))) throw forbidden('Bu dars fan tarifida ochiladi', 'PAYWALL');
  const p = await db.lessonProgress.findUnique({ where: { userId_lessonId: { userId, lessonId } } });
  if (!p) { await db.lessonProgress.create({ data: { userId, lessonId } }); await track(userId, 'lesson_start'); }
}
export async function lessonState(userId: string, lessonId: string) {
  const a = await db.attempt.findFirst({ where: { userId, kind: 'PRACTICE', refId: lessonId, status: 'OPEN' }, include: { responses: { include: { version: { include: full } } } } });
  return Object.fromEntries((a?.responses ?? []).map((r) => [r.versionId, { correct: r.isCorrect === true, raw: r.raw, first: false, q: explained(r.version) }]));
}
export async function lessonFinish(userId: string, lessonId: string) {
  const l = await db.lesson.findFirst({ where: { id: lessonId, ...visible() } });
  const a = await db.attempt.findFirst({ where: { userId, kind: 'PRACTICE', refId: lessonId, status: 'OPEN' }, include: { responses: { include: { version: true } } } });
  if (!l || !a) throw bad('Avval savollarni ishlang');
  const need = await db.questionVersion.count({ where: { isCurrent: true, skillCode: l.skillCode, slot: { in: ['indep', 'final'] }, question: { bank: 'LESSON' }, ...visible() } });
  const own = a.responses.filter((r) => ['indep', 'final'].includes(r.version.slot));
  if (own.length < need) throw bad(`Mustaqil va yakuniy savollardan ${need - own.length} tasi qoldi`, 'INCOMPLETE');
  const correct = own.filter((r) => r.isCorrect).length;
  const score = correct / need;
  await db.attempt.update({ where: { id: a.id }, data: { status: 'DONE', finishedAt: new Date(), result: { correct, total: need } } });
  await db.lessonProgress.upsert({ where: { userId_lessonId: { userId, lessonId } }, create: { userId, lessonId, finishedAt: new Date(), score }, update: { finishedAt: new Date(), score } });
  await pushSet(userId, l.skillCode, `dars:${lessonId}`, score);
  await track(userId, 'lesson_finish');
  return { correct, total: need, passed: score >= 0.8 };
}
export async function practiceSet(userId: string, f: { skill?: string; section?: string; difficulty?: number }) {
  const caps = await capsOf(userId), paid = caps.has('math') && caps.has('english');
  const free = (await db.lesson.findMany({ where: { isFree: true } })).map((l) => l.skillCode).concat(SKILLS.filter((s) => caps.has(sectionCap(s[1]))).map((s) => s[0]));
  const pool = await db.questionVersion.findMany({
    where: { isCurrent: true, question: { bank: { in: ['REVIEW', 'LESSON'] } }, slot: { in: ['review', 'indep'] }, ...visible(),
      skillCode: { in: f.skill ? [f.skill] : undefined, ...(paid ? {} : { in: f.skill ? free.filter((s) => s === f.skill) : free }) },
      ...(f.section ? { section: f.section } : {}), ...(f.difficulty ? { difficulty: f.difficulty } : {}) }, include: full });
  const seen = await db.response.groupBy({ by: ['versionId'], where: { attempt: { userId } }, _max: { savedAt: true } });
  const last = new Map(seen.map((s) => [s.versionId, s._max.savedAt!.getTime()]));
  const set = pool.map((q) => ({ q, k: last.get(q.id) ?? Math.random() })).sort((a, b) => a.k - b.k).slice(0, 5).map((x) => x.q);
  return { ref: `mashq:${Date.now().toString(36)}`, questions: set.map((q) => publicQuestion(q, true)), paid };
}
export async function practiceFinish(userId: string, ref: string) {
  const a = await db.attempt.findFirst({ where: { userId, kind: 'PRACTICE', refId: ref, status: 'OPEN' }, include: { responses: { include: { version: true } } } });
  if (!a) throw notFound();
  const by = new Map<string, boolean[]>();
  for (const r of a.responses) by.set(r.version.skillCode, [...(by.get(r.version.skillCode) ?? []), r.isCorrect === true]);
  for (const [skill, rs] of by) if (rs.length >= 2) await pushSet(userId, skill, ref, rs.filter(Boolean).length / rs.length);
  const correct = a.responses.filter((r) => r.isCorrect).length;
  await db.attempt.update({ where: { id: a.id }, data: { status: 'DONE', finishedAt: new Date(), result: { correct, total: a.responses.length } } });
  return { correct, total: a.responses.length };
}

// ---------- Xatolar daftari ----------
export async function errorList(userId: string) {
  const rows = await db.reviewDue.findMany({ where: { userId }, orderBy: [{ resolvedAt: { sort: 'asc', nulls: 'first' } }, { dueAt: 'asc' }], take: 200 });
  const vs = await db.questionVersion.findMany({ where: { id: { in: rows.map((r) => r.versionId) } }, include: full });
  return rows.map((r) => ({ id: r.id, source: r.source, raw: r.raw, cause: r.cause, stage: r.stage, dueAt: r.dueAt.toISOString(), resolved: !!r.resolvedAt, skillCode: r.skillCode, q: explained(vs.find((v) => v.id === r.versionId)!) }));
}
async function ownReview(userId: string, id: string) {
  const r = await db.reviewDue.findFirst({ where: { id, userId } });
  if (!r) throw notFound();
  return r;
}
export async function setCause(userId: string, id: string, cause: string) {
  await ownReview(userId, id);
  await db.reviewDue.update({ where: { id }, data: { cause } });
}
export async function reviewQuestion(userId: string, id: string) {
  const r = await ownReview(userId, id);
  const pool = await db.questionVersion.findMany({ where: { isCurrent: true, skillCode: r.skillCode, slot: { in: ['review', 'indep', 'final'] }, question: { bank: { in: ['REVIEW', 'LESSON'] } }, ...visible() }, include: full });
  const seen = r.seen as string[];
  const done = new Set((await db.response.findMany({ where: { attempt: { userId } }, select: { versionId: true } })).map((x) => x.versionId));
  const rank = (q: (typeof pool)[number]) => (seen.includes(q.id) ? 4 + seen.lastIndexOf(q.id) / 1000 : 0) + (done.has(q.id) ? 2 : 0) + (q.slot === 'review' ? 0 : 1);
  const q = pool.filter((x) => x.id !== r.versionId).sort((a, b) => rank(a) - rank(b))[0];
  if (!q) throw new ApiError(404, 'NO_SIMILAR', "Bu ko‘nikma uchun o‘xshash savol hali tayyor emas. Yuqoridagi yechimni qayta ko‘rib chiqing.");
  if (seen.at(-1) !== q.id) await db.reviewDue.update({ where: { id }, data: { seen: [...seen, q.id] } });
  return { question: publicQuestion(q), isNew: !done.has(q.id), due: r.dueAt <= new Date() };
}
export async function reviewAnswer(userId: string, b: { id: string; versionId: string; raw: string; confidence: number; timeMs: number }) {
  const r = await ownReview(userId, b.id);
  if ((r.seen as string[]).at(-1) !== b.versionId || r.versionId === b.versionId) throw bad('Bu savol takrorlash uchun berilmagan');
  const v = await db.questionVersion.findUniqueOrThrow({ where: { id: b.versionId }, include: full });
  if (v.type === 'SPR') { const e = validateSpr(b.raw); if (e) throw new ApiError(422, 'SPR_FORMAT', e); }
  const correct = grade(v.type, b.raw, v.answer as AnswerKey) === true;
  const n = nextReview(r.stage, correct, b.confidence, r.dueAt <= new Date());
  await db.$transaction(async (tx) => {
    const a = await tx.attempt.create({ data: { userId, kind: 'REVIEW', refId: r.id, status: 'DONE', finishedAt: new Date(), config: {}, result: { correct: +correct, total: 1 } } });
    await tx.response.create({ data: { attemptId: a.id, versionId: v.id, raw: b.raw, isCorrect: correct, confidence: b.confidence, timeMs: b.timeMs } });
    await bumpMastery(tx, userId, v.skillCode, correct);
    await tx.reviewDue.update({ where: { id: r.id }, data: { stage: n.stage, resolvedAt: n.resolved ? new Date() : null, ...(n.days ? { dueAt: new Date(Date.now() + n.days * DAY) } : {}) } });
  });
  return { correct, q: explained(v), next: n };
}
