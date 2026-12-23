import { db } from '../lib/db';
import { CAUSES } from '../lib/domain';
import * as A from './auth';
import * as AI from './ai';
import * as B from './books';
import * as E from './export';
import * as G from './groups';
import * as S from './social';
import * as T from './tests';
import * as TG from './telegram';
import * as V from './vocab';
import { needFeature, noExam } from './access';
import { ApiError, bad, forbidden, int, notFound, rateLimit, str } from './http';

type Ctx = { req: Request; b: Record<string, unknown>; raw: string; p: string[]; ip: string };
type H = (c: Ctx) => Promise<unknown>;
const opt = (v: unknown, n: string, m = 200) => (v ? str(v, n, m) : undefined);
const oneOf = <const X extends string>(v: unknown, xs: readonly X[], n: string): X => { if (!xs.includes(v as X)) throw bad(`${n} noto‘g‘ri`); return v as X; };
const list = (v: unknown, n: string, max = 100) => { if (v == null) return []; if (!Array.isArray(v) || v.length > max) throw bad(`${n} noto‘g‘ri`); return v.map((x) => str(x, n, 80)); };
const ms = (v: unknown) => Math.min(3600000, Math.max(0, Math.round(Number(v) || 0)));
const date = (v: unknown, n: string) => { const d = new Date(str(v, n, 40)); if (Number.isNaN(d.getTime())) throw bad(`${n} noto‘g‘ri`); return d; };
const scope = (s: unknown): V.Scope => { const x = (s ?? {}) as Record<string, unknown>; return { list: x.list ? oneOf(x.list, ['all', 'mine', 'starred', 'new', 'wrong', 'due'], 'Ro‘yxat') : undefined, topic: opt(x.topic, 'Mavzu'), q: opt(x.q, 'Qidiruv', 80), ids: x.ids ? list(x.ids, 'Kartalar') : undefined }; };
const filter = (s: unknown): T.Filter => { const x = (s ?? {}) as Record<string, unknown>; return { section: x.section ? oneOf(x.section, ['MATH', 'RW'], 'Fan') : undefined, skills: x.skills ? list(x.skills, 'Ko‘nikma') : undefined, domain: opt(x.domain, 'Domen'), difficulty: x.difficulty ? int(x.difficulty, 'Qiyinlik', 1, 3) : undefined, type: x.type ? oneOf(x.type, ['MC', 'SPR'], 'Tur') : undefined, onlyNew: x.onlyNew === true, flagged: x.flagged === true, wrongOnly: x.wrongOnly === true, own: x.own === true }; };
const newTest = (b: Record<string, unknown>): T.NewTest => ({ source: oneOf(b.source, ['VOCAB', 'QUESTIONS'], 'Manba'), mode: b.mode ? oneOf(b.mode, T.MODES, 'Rejim') : undefined, scope: scope(b.scope), filter: filter(b.filter), count: int(b.count, 'Savollar soni', 1, 100), seconds: b.seconds ? int(b.seconds, 'Vaqt', 30, 14400) : undefined, reveal: b.reveal === 'end' ? 'end' : 'now', adaptive: b.adaptive === true, accept: b.accept === true, title: opt(b.title, 'Nom', 100) });
const me = async () => { const u = await A.ensureUser(); return u; };
const full = async () => { const u = await A.requireUser(); return u; };

export const POST2: Record<string, H> = {
  'start': async ({ b }) => { const u = await me(); const goal = b.goal ? int(b.goal, 'Maqsad', 700, 800) : null, planDays = b.planDays ? int(b.planDays, 'Muddat', 1, 400) : null, examDate = b.examDate ? date(b.examDate, 'Sana') : null; if (examDate && examDate < new Date()) throw bad('Sana kelajakda bo‘lsin'); if (![15, 30, 60, 90].includes(b.dailyMinutes as number)) throw bad('Kunlik vaqt 15, 30, 60 yoki 90 daqiqa');
    await db.user.update({ where: { id: u.id }, data: { usage: oneOf(b.usage, ['SELF', 'TEACH', 'BOTH'], 'Maqsad'), track: oneOf(b.track, ['MATH', 'ENGLISH', 'COMPLETE'], 'Yo‘l'), goal, planDays, dailyMinutes: b.dailyMinutes as number, ...(examDate ? { examDate } : planDays ? { examDate: new Date(Date.now() + planDays * 86400000) } : {}) } }); },
  'track/set': async ({ b }) => { const u = await full(); await db.user.update({ where: { id: u.id }, data: { track: oneOf(b.track, ['MATH', 'ENGLISH', 'COMPLETE'], 'Yo‘l') } }); },
  'cards/list': async ({ b }) => { needFeature('vocab'); const u = await me(); await noExam(u.id); return { cards: await V.listCards(u.id, scope(b)), stats: await V.vocabStats(u.id) }; },
  'cards/add': async ({ b }) => { needFeature('vocab'); const u = await me(); await noExam(u.id); return Array.isArray(b.ids) ? { added: await V.addMany(u.id, list(b.ids, 'Kartalar')) } : V.addCard(u.id, str(b.id, 'Karta')); },
  'cards/star': async ({ b }) => { const u = await me(); await V.starCard(u.id, str(b.id, 'Karta'), b.on === true); },
  'cards/rate': async ({ b }) => { const u = await me(); await noExam(u.id); return V.rateCard(u.id, str(b.id, 'Karta'), int(b.rating, 'Baho', 1, 3) as 1); },
  'test/count': async ({ b }) => { needFeature('tests'); return { available: await T.available((await me()).id, newTest(b)) }; },
  'test/new': async ({ b }) => { needFeature('tests'); const u = await me(); await noExam(u.id); return T.createTest(u.id, newTest(b)); },
  'test/get': async ({ b }) => { const u = await full(); await noExam(u.id); return T.testView(u.id, str(b.id, 'Test')); },
  'test/answer': async ({ b }) => T.answerTest((await full()).id, str(b.id, 'Test'), { idx: int(b.idx, 'Savol', 0, 400), raw: b.raw == null || b.raw === '' ? null : str(b.raw, 'Javob', 120), timeMs: ms(b.timeMs), confidence: b.confidence ? int(b.confidence, 'Ishonch', 1, 3) : undefined, helped: b.helped === true, flagged: b.flagged === true, mid: str(b.mid, 'Kalit', 64) }),
  'test/finish': async ({ b }) => T.finishTest((await full()).id, str(b.id, 'Test')),
  'test/cause': async ({ b }) => { const c = str(b.cause, 'Sabab'); if (!CAUSES.some((x) => x[0] === c)) throw bad('Sabab noto‘g‘ri'); await T.setTestCause((await full()).id, str(b.id, 'Test'), int(b.idx, 'Savol', 0, 400), c); },
  'test/follow': async ({ b }) => { const u = await full(); await noExam(u.id); return T.followUp(u.id, str(b.id, 'Test'), oneOf(b.kind, ['wrong', 'similar'], 'Amal')); },
  'test/terms': async ({ b }) => { const u = await full(), v = await T.testView(u.id, str(b.id, 'Test')); if (!v.revealed) throw forbidden('Test tugamagan'); const cs = await V.termsIn(u.id, v.items.flatMap((i) => (i.kind === 'q' ? [i.q.stem, i.q.passage ?? ''] : []))), ids = [...new Set([...cs.map((c) => c.id), ...v.items.flatMap((i) => (i.kind === 'c' && i.key && 'card' in i.key ? [i.key.card!.answer] : []))])]; return { added: await V.addMany(u.id, ids), found: ids.length }; },
  'book/place': async ({ b }) => { await B.savePlace((await me()).id, str(b.bookId, 'Kitob'), opt(b.blockId, 'Joy') ?? null, opt(b.section, 'Bob') ?? null); },
  'book/note': async ({ b }) => B.addNote((await me()).id, { bookId: str(b.bookId, 'Kitob'), blockId: str(b.blockId, 'Joy'), kind: str(b.kind, 'Tur'), quote: typeof b.quote === 'string' ? b.quote.slice(0, 600) : '', text: typeof b.text === 'string' ? b.text.slice(0, 2000) : '' }),
  'book/note/delete': async ({ b }) => { await B.delNote((await full()).id, str(b.id, 'Izoh')); },
  'pdf/variants': async ({ b, ip }) => { needFeature('pdf'); const u = await me(); rateLimit(`pdf:${u.isGuest ? ip : u.id}`, 20, 3600); const m = (b.meta ?? {}) as Record<string, unknown>;
    return E.makeVariants(u.id, { title: opt(b.title, 'Nom', 100) ?? 'SAT Math tarqatma', filter: filter(b.filter), count: int(b.count, 'Savollar soni', 1, 100), variants: int(b.variants, 'Variantlar', 1, 4), parallel: b.parallel === true, accept: b.accept === true, meta: { group: opt(m.group, 'Guruh', 80), date: opt(m.date, 'Sana', 20), lang: oneOf(m.lang ?? 'EN', ['EN', 'UZ', 'BOTH'], 'Til'), workspace: m.workspace === true, sheet: m.sheet !== false } }); },
  'pdf/terms': async ({ b, ip }) => { needFeature('pdf'); const u = await me(); rateLimit(`pdf:${u.isGuest ? ip : u.id}`, 20, 3600); return E.makeTerms(u.id, scope(b.scope), oneOf(b.layout ?? 'full', ['full', 'blank', 'cards'], 'Shakl'), opt(b.title, 'Nom', 100) ?? 'Lug‘atim'); },
  'pdf/errors': async () => { needFeature('pdf'); return E.makeErrors((await full()).id); },
  'pdf/test': async ({ b }) => { needFeature('pdf'); return E.makeTestPdf((await full()).id, str(b.id, 'Test')); },
  'pdf/book': async ({ b }) => { needFeature('pdf'); return E.makeBook((await full()).id, str(b.bookId, 'Kitob'), list(b.chapters, 'Boblar'), opt(b.pages, 'Sahifalar', 60) ?? ''); },
  'pdf/report': async ({ b }) => E.makeReport((await full()).id, str(b.id, 'Topshiriq')),
  'pdf/status': async ({ b }) => { const j = await E.jobOf((await full()).id, str(b.token, 'Hujjat')); return { status: j.status, error: j.error, parts: j.parts, title: j.title, kind: j.kind, expiresAt: j.expiresAt }; },
  'pdf/retry': async ({ b }) => E.retry((await full()).id, str(b.token, 'Hujjat')),
  'ai/help': async ({ b }) => { needFeature('ai'); const u = await me(); rateLimit(`ai:${u.id}`, 60, 600); return AI.help(u.id, { versionId: str(b.versionId, 'Savol'), action: oneOf(b.action, Object.keys(AI.ACTIONS) as AI.Action[], 'Amal'), raw: opt(b.raw, 'Javob', 20) }); },
  'scan/text': async ({ b }) => { needFeature('scan'); return AI.analyzeText((await me()).id, str(b.text, 'Matn', 3000)); },
  'group/new': async ({ b }) => { needFeature('groups'); return G.createGroup(await full(), str(b.name, 'Guruh nomi', 80), b.inOrg === true); },
  'group/invite': async ({ b }) => G.invite((await full()).id, str(b.id, 'Guruh'), int(b.days ?? 7, 'Muddat', 1, 60)),
  'group/revoke': async ({ b }) => G.revokeInvite((await full()).id, str(b.id, 'Guruh')),
  'group/join': async ({ b, ip }) => { needFeature('groups'); return G.join(await full(), str(b.code, 'Kod', 30), ip); },
  'group/remove': async ({ b }) => G.removeMember((await full()).id, str(b.id, 'Guruh'), str(b.studentId, 'O‘quvchi')),
  'group/assign': async ({ b }) => G.assign((await full()).id, { groupId: str(b.groupId, 'Guruh'), title: str(b.title, 'Nom', 100), kind: oneOf(b.kind, ['TEST', 'VOCAB', 'LESSON'], 'Tur'), refId: opt(b.refId, 'Dars'), filter: filter(b.filter), topic: opt(b.topic, 'Mavzu'), mode: b.mode ? oneOf(b.mode, T.MODES, 'Rejim') : undefined, count: int(b.count ?? 5, 'Savollar soni', 1, 100), studentIds: list(b.studentIds, 'O‘quvchilar', 300), startsAt: date(b.startsAt, 'Boshlanish'), dueAt: date(b.dueAt, 'Muddat'), maxAttempts: int(b.maxAttempts ?? 1, 'Urinishlar', 1, 10), allowLate: b.allowLate !== false, reveal: str(b.reveal, 'Yechim'), grading: str(b.grading, 'Baholash'), minutes: int(b.minutes ?? 0, 'Vaqt', 0, 240), accept: b.accept === true }),
  'group/start': async ({ b }) => { const u = await full(); await noExam(u.id); return G.startAssignment(u.id, str(b.id, 'Topshiriq')); },
  'group/reteach': async ({ b }) => G.reteach((await full()).id, str(b.id, 'Topshiriq')),
  'teacher/import': async ({ b }) => { const u = await full(); if (b.commit === true && b.author !== true) throw bad('Savollar muallifi ekaningizni tasdiqlang'); return G.teacherImport(u, str(b.text, 'Fayl', 2_000_000), b.commit === true); },
  'org/add': async ({ b }) => G.orgAdd(await full(), str(b.email, 'Email')),
  'org/remove': async ({ b }) => G.orgRemove(await full(), str(b.userId, 'O‘qituvchi')),
  'admin/org': async ({ b }) => { const u = await A.requireRole('ADMIN'), m = await db.user.findUnique({ where: { email: str(b.email, 'Email').toLowerCase() } }); if (!m) throw bad('Boshqaruvchi hisobi topilmadi'); if (await db.orgMember.findFirst({ where: { userId: m.id } })) throw bad('Bu odam boshqa markazda'); const o = await db.org.create({ data: { name: str(b.name, 'Markaz nomi', 100), maxTeachers: int(b.maxTeachers ?? 5, 'Kvota', 1, 500), members: { create: { userId: m.id, role: 'MANAGER' } } } }); await A.audit(u.id, 'org.create', o.id); return { id: o.id }; },
  'contest/enter': async ({ b }) => { needFeature('contest'); const u = await me(); await noExam(u.id); return S.enter(u.id, str(b.id, 'Musobaqa')); },
  'contest/friend': async ({ b }) => S.friendTest(await me(), b.kind === 'VOCAB' ? 'VOCAB' : 'QUESTIONS'),
  'profile/rank': async ({ b }) => { const u = await full(), alias = opt(b.alias, 'Taxallus', 24) ?? null; if (b.show === true && (!alias || alias === u.name || /[@\d]{5,}/.test(alias))) throw bad('Reyting uchun ismingizdan boshqa taxallus tanlang'); await db.user.update({ where: { id: u.id }, data: { alias, showRank: b.show === true, region: opt(b.region, 'Hudud', 40) ?? null } }); },
  'cert': async ({ b }) => S.certificate(await full(), str(b.course, 'Kurs')),
  'telegram/code': async () => { needFeature('telegram'); const u = await full(); if (u.isGuest) throw forbidden('Telegram uchun hisob kerak', 'NEED_ACCOUNT'); return TG.newCode(u.id); },
  'telegram/settings': async ({ b }) => TG.saveSettings((await full()).id, (b.settings ?? {}) as object, b.consent === true),
  'telegram/unlink': async () => TG.unlink((await full()).id),
  // Lokal simulyator: haqiqiy token bo‘lsa yopiladi
  'telegram/sim': async ({ b }) => { needFeature('telegram'); if (process.env.TELEGRAM_BOT_TOKEN || process.env.CONTENT_MODE === 'live') throw notFound(); const u = await full(), chatId = `sim-${u.id}`; if (b.daily === true) await TG.daily(); else await say(chatId, str(b.text, 'Xabar', 200)); return { log: (await db.telegramMessage.findMany({ where: { chatId }, orderBy: [{ at: 'desc' }], take: 12 })).reverse().map((m) => m.text) }; },
};
const say = async (chatId: string, text: string) => TG.handle({ update_id: Date.now(), message: { chat: { id: chatId }, text } });
export async function telegramHook(req: Request, raw: string) {
  const s = process.env.TELEGRAM_WEBHOOK_SECRET; if (!s || req.headers.get('x-telegram-bot-api-secret-token') !== s) throw forbidden();
  await TG.handle(JSON.parse(raw) as TG.Update); await TG.flush(); return { ok: true };
}
export async function scanUpload(req: Request) {
  needFeature('scan'); const u = await me(); rateLimit(`scan:${u.id}`, 15, 3600);
  if (Number(req.headers.get('content-length') ?? 0) > 4_100_000) throw new ApiError(413, 'TOO_BIG', 'Rasm 4 MB dan oshmasin');
  const img = Buffer.from(await req.arrayBuffer()), q = new URL(req.url).searchParams;
  return q.get('ai') === '1' ? { ...(await AI.scanTeacher(u.id, img, q.get('consent') === '1')), confidence: null, unsure: [] } : AI.ocr(u.id, img);
}
