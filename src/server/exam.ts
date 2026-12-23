// Moslashuvchi sinov dvigateli. Vaqt, marshrut va baholash faqat serverda.
import { db, type Tx } from '../lib/db';
import { SKILLS, type ExamConfig } from '../lib/domain';
import { grade, type AnswerKey } from '../lib/spr';
import { track } from './auth';
import { need } from './access';
import { explained, isDemoMode, publicQuestion } from './content';
import { addError, bumpMastery, lessonRefs } from './learn';
import { ApiError, bad, notFound } from './http';

type Lock = { id: string; userId: string; step: number; status: string; refId: string; config: ExamConfig };
async function lock(tx: Tx, attemptId: string, userId: string): Promise<Lock> {
  const [a] = await tx.$queryRaw<Lock[]>`SELECT id, "userId", step, status, "refId", config FROM "Attempt" WHERE id = ${attemptId} AND "userId" = ${userId} AND kind = 'EXAM' FOR UPDATE`;
  if (!a) throw notFound();
  return a;
}
const deadline = (from: Date, seconds: number) => new Date(from.getTime() + seconds * 1000);

export async function listForms() {
  const fs = await db.examForm.findMany({ where: isDemoMode() ? { status: { not: 'RETIRED' } } : { status: 'PUBLISHED' }, orderBy: { id: 'asc' } });
  return fs.map((f) => ({ id: f.id, title: f.title, isShort: f.isShort, config: f.config as ExamConfig }));
}
export async function startExam(userId: string, formId: string) {
  const f = (await listForms()).find((x) => x.id === formId);
  if (!f) throw notFound();
  if (!f.isShort) await need(userId, 'To‘liq sinov Mock, Math yoki Complete tarifida ochiladi', 'mock');
  const open = await db.attempt.findFirst({ where: { userId, kind: 'EXAM', refId: formId, status: 'OPEN' } });
  if (open) return open.id;
  const id = await db.$transaction(async (tx) => {
    const a = await tx.attempt.create({ data: { userId, kind: 'EXAM', refId: formId, config: f.config } });
    await openStep(tx, { id: a.id, userId, step: 0, status: 'OPEN', refId: formId, config: f.config }, 0);
    return a.id;
  });
  await track(userId, 'exam_start');
  return id;
}
async function openStep(tx: Tx, a: Lock, step: number, routing?: { pct: number; threshold: number; variant: string }) {
  const s = a.config.steps[step];
  const now = new Date();
  let moduleId: string | null = null;
  if (s.section !== 'BREAK') {
    const variant = s.stage === 1 ? 'base' : routing!.variant;
    const m = await tx.module.findUnique({ where: { formId_section_stage_variant: { formId: a.refId, section: s.section, stage: s.stage, variant } }, include: { _count: { select: { items: true } } } });
    if (!m || m._count.items !== s.questions) throw new ApiError(500, 'FORM_BROKEN', 'Sinov formasi to‘liq emas');
    moduleId = m.id;
  }
  await tx.attemptModule.create({ data: { attemptId: a.id, step, moduleId, startedAt: now, deadlineAt: deadline(now, s.seconds), routing } });
  await tx.attempt.update({ where: { id: a.id }, data: { step } });
}
async function closeStep(tx: Tx, a: Lock, by: 'student' | 'timeout') {
  const run = await tx.attemptModule.findUniqueOrThrow({ where: { attemptId_step: { attemptId: a.id, step: a.step } }, include: { module: { include: { items: { include: { version: true } } } } } });
  const now = new Date();
  let correct: number | null = null, total: number | null = null;
  if (run.module) {
    const rs = new Map((await tx.response.findMany({ where: { attemptId: a.id } })).map((r) => [r.versionId, r]));
    correct = 0; total = run.module.items.length;
    for (const it of run.module.items) {
      const r = rs.get(it.versionId);
      const ok = grade(it.version.type, r?.raw, it.version.answer as AnswerKey);
      if (ok) correct++;
      if (r) await tx.response.update({ where: { attemptId_versionId: { attemptId: a.id, versionId: it.versionId } }, data: { isCorrect: ok } });
    }
  }
  await tx.attemptModule.update({ where: { attemptId_step: { attemptId: a.id, step: a.step } }, data: { submittedAt: now, closedBy: by, correct, total } });
  const next = a.step + 1;
  if (next >= a.config.steps.length) return finish(tx, a);
  const s = a.config.steps[next];
  let routing;
  if (s.stage === 2) {
    const pct = correct! / total!;
    routing = { pct, threshold: a.config.routeThreshold, variant: pct >= a.config.routeThreshold ? 'hard' : 'easy' };
  }
  await openStep(tx, a, next, routing);
  a.step = next;
}
// Muddat tugagan bo‘lsa modulni server yopadi. Mijoz oflayn bo‘lsa ham o‘tgan modulga javob qo‘shilmaydi.
async function expire(tx: Tx, a: Lock) {
  if (a.status !== 'OPEN') return;
  const run = await tx.attemptModule.findUniqueOrThrow({ where: { attemptId_step: { attemptId: a.id, step: a.step } } });
  if (Date.now() > run.deadlineAt.getTime() + a.config.graceMs) await closeStep(tx, a, 'timeout');
}
async function finish(tx: Tx, a: Lock) {
  const runs = await tx.attemptModule.findMany({ where: { attemptId: a.id }, include: { module: { include: { items: { include: { version: true }, orderBy: { position: 'asc' } } } } }, orderBy: { step: 'asc' } });
  const rs = new Map((await tx.response.findMany({ where: { attemptId: a.id } })).map((r) => [r.versionId, r]));
  const items = runs.flatMap((run) => (run.module?.items ?? []).map((it) => ({ v: it.version, r: rs.get(it.versionId) })));
  const domains: Record<string, { section: string; correct: number; total: number }> = {};
  const skills = new Map<string, number[]>();
  let correct = 0, blank = 0, timeMs = 0;
  for (const { v, r } of items) {
    const ok = r?.isCorrect === true;
    if (ok) correct++;
    if (r?.isCorrect == null) blank++;
    timeMs += r?.timeMs ?? 0;
    const d = (domains[v.domain] ??= { section: v.section, correct: 0, total: 0 });
    d.total++; if (ok) d.correct++;
    skills.set(v.skillCode, [...(skills.get(v.skillCode) ?? []), +ok]);
    await bumpMastery(tx, a.userId, v.skillCode, ok);
    if (r?.isCorrect === false) await addError(tx, a.userId, v, 'sinov', r.raw);
  }
  const order = SKILLS.map((s) => s[0]);
  const weak = [...skills].map(([k, x]) => ({ k, s: x.reduce((p, c) => p + c, 0) / x.length })).filter((x) => x.s < 1).sort((x, y) => x.s - y.s || order.indexOf(x.k) - order.indexOf(y.k)).map((x) => x.k);
  const lessons = await lessonRefs();
  const next = [...new Set([...weak.flatMap((k) => lessons.filter((l) => l.skill === k)), ...weak.flatMap((k) => lessons.filter((l) => l.section === SKILLS.find((s) => s[0] === k)?.[1]))])].slice(0, 3).map((l) => l.id);
  await tx.attempt.update({ where: { id: a.id }, data: { status: 'DONE', finishedAt: new Date(), result: { correct, blank, wrong: items.length - correct - blank, total: items.length, timeMs, domains, weak, next } } });
  a.status = 'DONE';
}

export async function examState(userId: string, attemptId: string) {
  return db.$transaction(async (tx) => {
    const a = await lock(tx, attemptId, userId);
    await expire(tx, a);
    const now = Date.now();
    if (a.status !== 'OPEN') return { status: a.status, now };
    const s = a.config.steps[a.step];
    const run = await tx.attemptModule.findUniqueOrThrow({ where: { attemptId_step: { attemptId: a.id, step: a.step } }, include: { module: { include: { items: { include: { version: { include: { choices: true } } }, orderBy: { position: 'asc' } } } } } });
    const ids = run.module?.items.map((i) => i.versionId) ?? [];
    const rs = await tx.response.findMany({ where: { attemptId: a.id, versionId: { in: ids } } });
    return {
      status: 'OPEN', now, step: a.step, steps: a.config.steps.length, section: s.section, stage: s.stage,
      startedAt: run.startedAt.getTime(), deadlineAt: run.deadlineAt.getTime(), warnSeconds: a.config.warnSeconds,
      questions: run.module?.items.map((i) => publicQuestion(i.version)) ?? [],
      saved: Object.fromEntries(rs.map((r) => [r.versionId, { raw: r.raw, flagged: r.flagged, rev: r.rev, timeMs: r.timeMs }])),
    };
  }, { timeout: 15000 });
}
export type SaveItem = { versionId: string; raw: string | null; flagged: boolean; timeMs: number; baseRev: number; mid: string };
export async function examSave(userId: string, attemptId: string, step: number, items: SaveItem[]) {
  return db.$transaction(async (tx) => {
    const a = await lock(tx, attemptId, userId);
    const run = await tx.attemptModule.findUnique({ where: { attemptId_step: { attemptId: a.id, step } }, include: { module: { include: { items: true } } } });
    const allowed = new Set(run?.module?.items.map((i) => i.versionId));
    if (!run || items.some((i) => !allowed.has(i.versionId))) throw bad("Savol bu modulga tegishli emas");
    const late = a.status !== 'OPEN' || a.step !== step || !!run.submittedAt || Date.now() > run.deadlineAt.getTime() + a.config.graceMs;
    const results: Record<string, { state: 'saved' | 'conflict' | 'late'; rev: number; raw: string | null; flagged: boolean }> = {};
    for (const i of items) {
      const key = { attemptId_versionId: { attemptId: a.id, versionId: i.versionId } };
      const old = await tx.response.findUnique({ where: key });
      if (old?.mutationId === i.mid) { results[i.versionId] = { state: 'saved', rev: old.rev, raw: old.raw, flagged: old.flagged }; continue; } // takroriy yuborish
      if (late) {
        // Kech kelgan javob bahoga kirmaydi, lekin yo‘qolmaydi: hisobotda alohida ko‘rinadi
        if (i.raw && i.raw !== old?.raw) await tx.response.upsert({ where: key, create: { attemptId: a.id, versionId: i.versionId, lateRaw: i.raw, rev: 1 }, update: { lateRaw: i.raw } });
        results[i.versionId] = { state: 'late', rev: old?.rev ?? 0, raw: old?.raw ?? null, flagged: old?.flagged ?? false };
        continue;
      }
      if (old && old.rev !== i.baseRev) { results[i.versionId] = { state: 'conflict', rev: old.rev, raw: old.raw, flagged: old.flagged }; continue; } // boshqa oynada o‘zgargan
      const data = { raw: i.raw, flagged: i.flagged, timeMs: Math.max(old?.timeMs ?? 0, i.timeMs), rev: (old?.rev ?? 0) + 1, mutationId: i.mid, savedAt: new Date() };
      await tx.response.upsert({ where: key, create: { attemptId: a.id, versionId: i.versionId, ...data }, update: data });
      results[i.versionId] = { state: 'saved', rev: data.rev, raw: i.raw, flagged: i.flagged };
    }
    return { results, late, now: Date.now() };
  }, { timeout: 15000 });
}
export async function examSubmit(userId: string, attemptId: string, step: number) {
  await db.$transaction(async (tx) => {
    const a = await lock(tx, attemptId, userId);
    if (a.status !== 'OPEN' || a.step > step) return; // ikkinchi marta bosilgan
    if (a.step < step) throw bad('Bu qism hali ochilmagan');
    const run = await tx.attemptModule.findUniqueOrThrow({ where: { attemptId_step: { attemptId: a.id, step } } });
    await closeStep(tx, a, Date.now() > run.deadlineAt.getTime() + a.config.graceMs ? 'timeout' : 'student');
  }, { timeout: 15000 });
  return examState(userId, attemptId);
}
export async function examReport(userId: string, attemptId: string) {
  const a = await db.attempt.findFirst({ where: { id: attemptId, userId, kind: 'EXAM' }, include: { modules: { orderBy: { step: 'asc' }, include: { module: { include: { items: { orderBy: { position: 'asc' }, include: { version: { include: { choices: true } } } } } } } }, responses: true } });
  if (!a) throw notFound();
  if (a.status !== 'DONE') return null; // sinov tugamaguncha kalit chiqmaydi
  const rs = new Map(a.responses.map((r) => [r.versionId, r]));
  return {
    id: a.id, finishedAt: a.finishedAt!, config: a.config as unknown as ExamConfig,
    result: a.result as unknown as { correct: number; blank: number; wrong: number; total: number; timeMs: number; domains: Record<string, { section: string; correct: number; total: number }>; weak: string[]; next: string[] },
    modules: a.modules.filter((m) => m.module).map((m) => ({
      section: m.module!.section, stage: m.module!.stage, variant: m.module!.variant, correct: m.correct!, total: m.total!, closedBy: m.closedBy, routing: m.routing as { pct: number; threshold: number } | null,
      items: m.module!.items.map((i) => { const r = rs.get(i.versionId); return { q: explained(i.version), raw: r?.raw ?? null, lateRaw: r?.lateRaw ?? null, correct: r?.isCorrect ?? null, timeMs: r?.timeMs ?? 0 }; }),
    })),
  };
}

// Shu formadagi savollardan nechtasi avval (boshqa formada ham) ko‘rilgan
export async function seenIn(userId: string, formId: string) {
  const qs = await db.moduleItem.findMany({ where: { module: { formId } }, select: { version: { select: { questionId: true } } } }), ids = new Set(qs.map((q) => q.version.questionId));
  const runs = await db.attemptModule.findMany({ where: { attempt: { userId, kind: 'EXAM' }, moduleId: { not: null } }, include: { module: { include: { items: { include: { version: { select: { questionId: true } } } } } } } });
  return new Set(runs.flatMap((r) => r.module!.items.map((i) => i.version.questionId)).filter((i) => ids.has(i))).size;
}
