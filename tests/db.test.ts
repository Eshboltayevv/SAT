import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { db } from '../src/lib/db';
import { DAY, FULL_CONFIG } from '../src/lib/domain';
import { grade, type AnswerKey } from '../src/lib/spr';
import { examReport, examSave, examState, examSubmit, startExam, type SaveItem } from '../src/server/exam';
import * as L from '../src/server/learn';
import * as P from '../src/server/pay';
import { importItems, reviewStep, studentSummary } from '../src/server/admin';
import { MATH } from '../content/questions-math';
import { RW } from '../content/questions-rw';
import { migrate } from '../scripts/migrate';
import { seed } from '../scripts/seed';

const user = (o: object = {}) => db.user.create({ data: o });
const sub = async (id: string) => { const o = await P.createOrder({ id, isGuest: false }, 'SOLO', 'sandbox'); await P.sandboxAct(id, o.id, 'PAID'); return o; };
const qid = async (id: string) => db.questionVersion.findFirstOrThrow({ where: { questionId: id, isCurrent: true } });
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e) => e.code);
afterAll(() => db.$disconnect());

// Dvigatelni rasmiy hajmda sinash uchun sintetik savollar (o‘quvchiga ko‘rinmaydi, RETIRED)
beforeAll(async () => {
  await db.examForm.create({ data: { id: 'synt', title: 'Sintetik', isShort: true, config: FULL_CONFIG } });
  for (const [section, n] of [['RW', 27], ['MATH', 22]] as const) for (const [variant, stage] of [['base', 1], ['easy', 2], ['hard', 2]] as const) {
    const m = await db.module.create({ data: { id: `s-${section}-${variant}`, formId: 'synt', section, stage, variant } });
    for (let i = 0; i < n; i++) {
      const id = `S-${section}-${variant}-${i}`;
      await db.question.create({ data: { id, bank: 'EXAM' } });
      const v = await db.questionVersion.create({ data: { questionId: id, version: 1, section, domain: section === 'RW' ? 'Craft and Structure' : 'Algebra', skillCode: section === 'RW' ? 'R.EXP.TRANS' : 'M.ALG.LIN1', difficulty: 2, type: 'MC', stem: id, answer: { label: 'A' }, solutionEn: 'SECRET', solutionUz: 'SECRET', hints: [], origin: 'test', contentHash: id, choices: { create: ['A', 'B', 'C', 'D'].map((label) => ({ label, text: label, whyUz: 'SECRET' })) } } });
      await db.moduleItem.create({ data: { moduleId: m.id, position: i, versionId: v.id } });
    }
  }
}, 60000);

type St = Extract<Awaited<ReturnType<typeof examState>>, { step: number }>;
const open = async (u: string, a: string) => (await examState(u, a)) as St;
async function answer(u: string, a: string, st: St, right: number) {
  const items: SaveItem[] = st.questions.map((q, i) => ({ versionId: q.id, raw: i < right ? 'A' : 'B', flagged: false, timeMs: 1000, baseRev: 0, mid: `${st.step}-${i}` }));
  return examSave(u, a, st.step, items);
}

describe('sinov dvigateli', () => {
  it.each([[17, 14, 'easy', 'easy'], [18, 14, 'hard', 'easy'], [17, 15, 'easy', 'hard'], [27, 22, 'hard', 'hard']])("RW %i, Math %i to‘g‘ri → %s / %s, 98 noyob savol", async (rw, m, rv, mv) => {
    const u = (await user()).id, a = await startExam(u, 'synt');
    const seen: string[] = [];
    for (let k = 0; k < 5; k++) {
      const st = await open(u, a); expect(st.step).toBe(k);
      const txt = JSON.stringify(st); for (const w of ['SECRET', 'answer', 'solution', 'why', 'hint']) expect(txt).not.toContain(w); // kalit mijozga ketmaydi
      expect(await examReport(u, a)).toBeNull();
      if (st.section !== 'BREAK') { seen.push(...st.questions.map((q) => q.id)); await answer(u, a, st, k === 0 ? rw : k === 3 ? m : 5); }
      await examSubmit(u, a, k);
    }
    expect(new Set(seen).size).toBe(98);
    const r = (await examReport(u, a))!;
    expect(r.modules.map((x) => x.variant)).toEqual(['base', rv, 'base', mv]);
    expect(r.result.correct).toBe(rw + m + 10); expect(r.result.total).toBe(98);
    expect(r.modules[1].routing).toMatchObject({ threshold: 0.65 });
  });
  it("vaqt tugasa modul yopiladi, kech javob hisobga kirmaydi, orqaga qaytib bo‘lmaydi", async () => {
    const u = (await user()).id, a = await startExam(u, 'synt'), st = await open(u, a), q = st.questions[0].id, q2 = st.questions[1].id;
    await examSave(u, a, 0, [{ versionId: q, raw: 'A', flagged: false, timeMs: 1, baseRev: 0, mid: 'x' }]);
    await db.attemptModule.update({ where: { attemptId_step: { attemptId: a, step: 0 } }, data: { deadlineAt: new Date(Date.now() - 10000) } });
    const late = await examSave(u, a, 0, [{ versionId: q2, raw: 'A', flagged: false, timeMs: 1, baseRev: 0, mid: 'y' }]);
    expect(late.results[q2].state).toBe('late');
    const s2 = await open(u, a); expect(s2.step).toBe(1); // uzilgan internetdan qaytish
    expect((await examSave(u, a, 0, [{ versionId: q, raw: 'B', flagged: false, timeMs: 1, baseRev: 1, mid: 'z' }])).results[q].state).toBe('late');
    const m = await db.attemptModule.findUniqueOrThrow({ where: { attemptId_step: { attemptId: a, step: 0 } } });
    expect(m).toMatchObject({ closedBy: 'timeout', correct: 1 });
    expect((await db.response.findUniqueOrThrow({ where: { attemptId_versionId: { attemptId: a, versionId: q2 } } }))).toMatchObject({ raw: null, lateRaw: 'A' });
  });
  it('ikki oyna: eski versiya ustidan yozmaydi, takroriy yuborish bir marta', async () => {
    const u = (await user()).id, a = await startExam(u, 'synt'), q = (await open(u, a)).questions[0].id;
    const it = (raw: string, baseRev: number, mid: string) => examSave(u, a, 0, [{ versionId: q, raw, flagged: false, timeMs: 1, baseRev, mid }]).then((r) => r.results[q]);
    expect(await it('A', 0, 'm1')).toMatchObject({ state: 'saved', rev: 1 });
    expect(await it('A', 0, 'm1')).toMatchObject({ state: 'saved', rev: 1 });
    expect(await it('C', 0, 'm2')).toMatchObject({ state: 'conflict', raw: 'A', rev: 1 });
    expect(await it('D', 1, 'm3')).toMatchObject({ state: 'saved', rev: 2 });
    await Promise.all([examSubmit(u, a, 0), examSubmit(u, a, 0), examSubmit(u, a, 0)]);
    expect((await open(u, a)).step).toBe(1);
    expect(await startExam(u, 'synt')).toBe(a);
  });
  it('begona sinov va begona savol yopiq', async () => {
    const u = (await user()).id, w = (await user()).id, a = await startExam(u, 'synt');
    expect(await code(examState(w, a))).toBe('NOT_FOUND'); expect(await code(examSubmit(w, a, 0))).toBe('NOT_FOUND');
    expect(await code(examSave(u, a, 0, [{ versionId: (await qid('S-RW-hard-0')).id, raw: 'A', flagged: false, timeMs: 0, baseRev: 0, mid: 'q' }]))).toBe('BAD_REQUEST');
    expect(await code(L.practiceCheck(u, { versionId: (await qid('S-RW-base-0')).id, raw: 'A', confidence: 2, timeMs: 1, ref: 'x' }))).toBe('NOT_FOUND');
  });
  it('32 parallel yozuv yo\'qolmaydi', async () => {
    const u = (await user()).id, a = await startExam(u, 'synt'), st = await open(u, a);
    await Promise.all(st.questions.map((q, i) => examSave(u, a, 0, [{ versionId: q.id, raw: 'A', flagged: false, timeMs: 1, baseRev: 0, mid: `p${i}` }])));
    expect(await db.response.count({ where: { attemptId: a, raw: 'A' } })).toBe(27);
  });
});
describe("o‘qish yo‘li", () => {
  it("diagnostika → natija → qo‘shimcha → xatolar", async () => {
    const u = (await user()).id; let d = await L.diagState(u); expect(d.questions.length).toBe(20); expect(JSON.stringify(d)).not.toMatch(/"(solution\w*|answer|why\w*|hints)":/);
    for (const q of d.questions) await L.diagSave(u, { versionId: q.id, raw: q.type === 'MC' ? 'A' : '1', confidence: 1, timeMs: 5 });
    const r = await L.diagSubmit(u); expect(r.gaps.length).toBe(3); expect(r.offerExtra).toBe(true); expect(r.firstLessonId).toBeTruthy();
    const n = (await L.errorList(u)).length; expect(n).toBeGreaterThan(8);
    await L.diagExtra(u); d = await L.diagState(u); expect(d.questions.length).toBe(25);
    for (const q of d.questions.slice(20)) await L.diagSave(u, { versionId: q.id, raw: '?', confidence: null, timeMs: 5 });
    const r2 = await L.diagSubmit(u); expect(r2.total).toBe(25); expect(r2.offerExtra).toBe(false); expect((await L.errorList(u)).length).toBe(n);
    expect(await code(L.diagExtra(u))).not.toBe('OK');
  });
  it("dars: birinchi javob hisobda, xato daftarga, o‘xshash savol, muddat", async () => {
    const u = (await user()).id; await L.lessonOpen(u, 'foiz-asl-narx'); expect(await code(L.lessonOpen(u, 'chiziqli-tenglama'))).toBe('PAYWALL');
    const items = MATH.filter((q) => q.id.startsWith('PCT-') && q.bank === 'LESSON');
    const go = async (id: string, raw: string) => L.practiceCheck(u, { versionId: (await qid(id)).id, raw, confidence: 3, timeMs: 1, ref: 'foiz-asl-narx' });
    expect(await code(go('PCT-G3', '3 1/2'))).toBe('SPR_FORMAT');
    const bad = await go('PCT-F1', 'C'); expect(bad.correct).toBe(false); expect(bad.q.whys.C).toContain('20%');
    expect((await go('PCT-F1', 'D')).correct).toBe(false);
    expect(await code(L.lessonFinish(u, 'foiz-asl-narx'))).toBe('INCOMPLETE');
    for (const q of items) if (q.id !== 'PCT-F1') expect((await go(q.id, q.a ?? q.values![0])).correct, q.id).toBe(true);
    expect(await L.lessonFinish(u, 'foiz-asl-narx')).toEqual({ correct: 6, total: 7, passed: true });
    const [e] = await L.errorList(u); expect(e.raw).toBe('C');
    const early = await L.reviewQuestion(u, e.id); expect(early.due).toBe(false); expect(early.isNew).toBe(true); expect(early.question.id).not.toBe(e.q.id);
    for (const [k, days] of [[0, 2], [1, 4], [2, 7], [3, null]] as const) {
      await db.reviewDue.update({ where: { id: e.id }, data: { dueAt: new Date(Date.now() - 1000) } });
      const q = await L.reviewQuestion(u, e.id), v = await db.questionVersion.findUniqueOrThrow({ where: { id: q.question.id } }), key = v.answer as { label?: string; values?: string[] };
      const r = await L.reviewAnswer(u, { id: e.id, versionId: v.id, raw: key.label ?? key.values![0], confidence: 3, timeMs: 1 });
      expect(r.next.days, `qadam ${k}`).toBe(days);
    }
    expect((await L.errorList(u))[0].resolved).toBe(true);
  });
  it("ustoz xulosasi va xato egasi ajratilgan", async () => { const u = (await user({ name: 'A' })).id, w = (await user()).id; await L.diagState(u); const v = await qid('PCT-G1'); await L.practiceCheck(u, { versionId: v.id, raw: 'B', confidence: 2, timeMs: 1, ref: 'x' }); const [e] = await L.errorList(u); expect(await code(L.setCause(w, e.id, 'calc'))).toBe('NOT_FOUND'); expect((await studentSummary(u)).mastery.length).toBe(1); expect((await studentSummary(w)).mastery.length).toBe(0); });
});
describe("to‘lov", () => {
  it('ikki marta va parallel kelgan hodisa: bitta obuna; qaytarish yopadi', async () => {
    const u = (await user({ isGuest: false })).id, o = await P.createOrder({ id: u, isGuest: false }, 'SOLO', 'sandbox');
    const e = { eventId: 'e1' + o.id, orderId: o.id, type: 'PAID' as const, amountUzs: 99000 };
    await Promise.all([1, 2, 3].map(() => P.applyEvent('sandbox', e))); await P.applyEvent('sandbox', { ...e, eventId: 'boshqa' + o.id });
    expect(await db.subscription.count({ where: { userId: u } })).toBe(1);
    await L.lessonOpen(u, 'chiziqli-tenglama');
    await P.sandboxAct(u, o.id, 'REFUNDED'); expect((await db.subscription.findFirstOrThrow({ where: { userId: u } })).status).toBe('REFUNDED');
    const w = (await user({ isGuest: false })).id; expect(await code(P.sandboxAct(w, o.id, 'PAID'))).toBe('NOT_FOUND');
  });
  it('imzo, summa, bekor qilish, yopiq tarif, mehmon', async () => {
    const u = (await user({ isGuest: false })).id, o = await P.createOrder({ id: u, isGuest: false }, 'SOLO', 'sandbox'), body = JSON.stringify({ eventId: 'z', orderId: o.id, type: 'PAID', amountUzs: 1 });
    expect(() => P.sandbox.verify(body, 'yolg\'on')).toThrow(); expect(() => P.sandbox.verify(body + ' ', P.sandbox.sign(body))).toThrow();
    expect(await code(P.applyEvent('sandbox', P.sandbox.verify(body, P.sandbox.sign(body))))).toBe('AMOUNT');
    await P.sandboxAct(u, o.id, 'CANCELED'); await P.sandboxAct(u, o.id, 'PAID'); expect(await db.subscription.count({ where: { userId: u } })).toBe(0);
    expect(await code(P.createOrder({ id: u, isGuest: false }, 'MENTOR', 'sandbox'))).toBe('PLAN_CLOSED'); expect(await code(P.createOrder({ id: u, isGuest: true }, 'SOLO', 'sandbox'))).toBe('NEED_ACCOUNT');
  });
  it('ketma-ket xarid muddatni uzaytiradi', async () => { const u = (await user({ isGuest: false })).id; await sub(u); await sub(u); const s = await db.subscription.findMany({ where: { userId: u }, orderBy: { endsAt: 'desc' } }); expect(Math.round((s[0].endsAt.getTime() - Date.now()) / DAY)).toBe(60); });
  it('Click adapteri: prepare → complete → takror', async () => {
    const u = (await user({ isGuest: false })).id, o = await P.createOrder({ id: u, isGuest: false }, 'SOLO', 'click');
    const mk = (x: Partial<P.ClickParams>) => { const p = { click_trans_id: '55', service_id: '777', merchant_trans_id: o.id, merchant_prepare_id: '', amount: '99000', action: '0', error: '0', sign_time: '2026-12-23 10:00:00', sign_string: '', ...x } as P.ClickParams; return { ...p, sign_string: P.clickSign(p, 'click-test') }; };
    expect((await P.clickCallback({ ...mk({}), sign_string: 'x' })).error).toBe(-1); expect((await P.clickCallback(mk({ amount: '1' }))).error).toBe(-2);
    expect((await P.clickCallback(mk({}))).error).toBe(0); const c = mk({ action: '1', merchant_prepare_id: o.id });
    expect((await P.clickCallback(c)).error).toBe(0); expect((await P.clickCallback(c)).error).toBe(0); expect(await db.subscription.count({ where: { userId: u } })).toBe(1);
  });
});
describe('kontent jarayoni', () => {
  it("AI tasdiqlay olmaydi, ikki inson kerak, live rejimda faqat nashr", async () => {
    const mk = async (n: string, q: string | null) => { const { passwordHash: _, ...x } = await user({ name: n, role: 'REVIEWER', qualification: q }); return x; };
    const a = await mk('A', 'Matematika ustozi'), b = await mk('B', 'Tilshunos'), c = await mk('C', null), v = await qid('PCT-R1');
    const go = (u: typeof a, human = true) => reviewStep(u, { kind: 'question', id: v.id, decision: 'approve', note: '', human });
    expect(await code(go(a, false))).toBe('HUMAN_REQUIRED'); expect(await code(go(c))).toBe('NO_QUALIFICATION');
    await go(a); await go(a); expect(await code(go(a))).toBe('SAME_REVIEWER'); expect((await go(b)).status).toBe('PUBLISHED');
    process.env.CONTENT_MODE = 'live';
    try { const s = await L.practiceSet((await user()).id, {}); expect(s.questions.map((q) => q.id)).toEqual([v.id]); expect(await code(L.diagState((await user()).id))).toBe('NO_CONTENT'); } finally { process.env.CONTENT_MODE = 'demo'; }
  });
  it('tahrir eski natijani buzmaydi; nashr qilingan versiya almashtirilguncha turadi', async () => {
    const { passwordHash: _, ...ad } = await user({ name: 'Ad', role: 'ADMIN' }), u = (await user()).id, old = await qid('TR-R1'), pub = await qid('PCT-R1');
    await L.practiceCheck(u, { versionId: old.id, raw: 'B', confidence: 2, timeMs: 1, ref: 't' });
    const t = JSON.stringify([{ ...RW.find((q) => q.id === 'TR-R1')!, uz: 'Yangi izoh' }, { ...MATH.find((q) => q.id === 'PCT-R1')!, uz: 'Yangi izoh' }]);
    expect((await importItems(ad, t, false)).written).toBe(0); expect((await importItems(ad, t, true)).written).toBe(2);
    expect((await qid('TR-R1')).version).toBe(2); expect((await qid('PCT-R1')).id).toBe(pub.id);
    const [e] = await L.errorList(u); expect(e.q.solutionUz).toBe(old.solutionUz);
  });
  it('huquqi tasdiqlanmagan resursda fayl yo\'q; hisob o\'chsa ma\'lumot ham o\'chadi', async () => {
    expect(await db.resource.count({ where: { filePath: { not: null }, license: { downloadAllowed: false } } })).toBe(0);
    const u = (await user({ isGuest: false })).id; await sub(u); await L.diagState(u);
    await db.paymentOrder.updateMany({ where: { userId: u }, data: { userId: null } }); await db.user.delete({ where: { id: u } });
    expect(await db.attempt.count({ where: { userId: u } })).toBe(0);
  });
});
it('migratsiya sxemaga mos va qayta ishga tushirish xavfsiz', async () => {
  await migrate(); await seed();
  const cols = await db.$queryRaw<{ t: string; c: string; n: string }[]>`SELECT table_name t, column_name c, is_nullable n FROM information_schema.columns WHERE table_schema = 'public'`;
  const m = (await import('../src/generated/prisma/client')).Prisma as unknown as Record<string, Record<string, string>>;
  for (const t of Object.values(m.ModelName)) { const want = Object.values(m[`${t}ScalarFieldEnum`]).sort(); expect(cols.filter((c) => c.t === t).map((c) => c.c).sort(), t).toEqual(want); }
  expect(grade('SPR', '5', { values: ['5'] } as AnswerKey)).toBe(true);
});
