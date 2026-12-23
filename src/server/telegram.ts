// Telegram bot. Token bo‘lmasa xabarlar navbatda qoladi va lokal simulyatorda ko‘rinadi.
import { randomInt } from 'node:crypto';
import { db } from '../lib/db';
import { DAY } from '../lib/domain';
import { dayKey, now } from '../lib/srs';
import { answerTest, createTest, testView } from './tests';
import { listCards } from './vocab';
import { bad } from './http';

export const TOPICS = { terms: 'Kuniga 10 termin', daily: 'Kun masalasi', quiz: 'Mini-test', tasks: 'Vazifa eslatmasi', wrong: 'Xato terminlar', weekly: 'Haftalik hisobot' } as const;
export type Settings = Record<keyof typeof TOPICS, boolean> & { quietFrom: number; quietTo: number };
export const DEFAULTS: Settings = { terms: false, daily: false, quiz: false, tasks: false, wrong: false, weekly: false, quietFrom: 22, quietTo: 8 };
export const realBot = () => !!process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_SEND === '1'; // ikkinchi kalit: egasining alohida ruxsati
export async function newCode(userId: string) {
  await db.telegramCode.deleteMany({ where: { userId, usedAt: null } });
  const code = String(randomInt(10 ** 7, 10 ** 8)); await db.telegramCode.create({ data: { code, userId, expiresAt: new Date(now().getTime() + 10 * 60000) } }); return { code };
}
export async function saveSettings(userId: string, s: Partial<Settings>, consent: boolean) {
  const l = await db.telegramLink.findUnique({ where: { userId } }); if (!l) throw bad('Avval Telegramni bog‘lang');
  const next = { ...DEFAULTS, ...(l.settings as object) } as Settings; for (const k of Object.keys(TOPICS) as (keyof typeof TOPICS)[]) if (typeof s[k] === 'boolean') next[k] = s[k]!;
  for (const k of ['quietFrom', 'quietTo'] as const) if (Number.isInteger(s[k]) && s[k]! >= 0 && s[k]! < 24) next[k] = s[k]!;
  if (Object.keys(TOPICS).some((k) => next[k as 'terms']) && !consent) throw bad('Xabar olish uchun rozilik kerak', 'CONSENT');
  await db.$transaction([db.telegramLink.update({ where: { userId }, data: { settings: next, stoppedAt: null } }), db.consent.create({ data: { userId, kind: 'telegram', granted: consent, version: '1' } })]);
}
export async function unlink(userId: string) { await db.telegramLink.deleteMany({ where: { userId } }); await db.consent.create({ data: { userId, kind: 'telegram', granted: false, version: '1' } }); }
async function say(chatId: string, dedupe: string, text: string) { await db.telegramMessage.createMany({ data: [{ chatId, dedupe, text }], skipDuplicates: true }); }
export async function flush() {
  if (!realBot()) return { sent: 0, mode: 'simulyator' }; let sent = 0;
  for (const m of await db.telegramMessage.findMany({ where: { status: 'QUEUED' }, orderBy: { at: 'asc' }, take: 50 })) { const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: m.chatId, text: m.text }), signal: AbortSignal.timeout(15000) }).catch(() => null); await db.telegramMessage.update({ where: { id: m.id }, data: { status: r?.ok ? 'SENT' : 'FAILED' } }); if (r?.ok) sent++; }
  return { sent, mode: 'telegram' };
}
const ask = async (userId: string, chatId: string, testId: string, tag: string) => {
  const t = await testView(userId, testId), i = t.items.find((x) => !x.my); if (!i || i.kind !== 'c') { await db.telegramLink.update({ where: { userId }, data: { openTest: null } }); return say(chatId, `${tag}:end`, `Mini-test tugadi: ${t.items.filter((x) => x.my?.correct).length} / ${t.items.length}. Batafsil: saytdagi Lug‘at bo‘limi.`); }
  await say(chatId, `${tag}:q${i.idx}`, `${i.prompt}\n${i.options.map((o, k) => `${'ABCD'[k]}) ${o.text}`).join('\n')}\nJavobni harf bilan yozing.`);
};
export type Update = { update_id: number; message?: { chat: { id: number | string }; text?: string } };
export async function handle(u: Update) {
  const chatId = String(u.message?.chat.id ?? ''), text = (u.message?.text ?? '').trim().slice(0, 200); if (!chatId || !text) return; const tag = `u${u.update_id}`;
  if (await db.telegramMessage.findFirst({ where: { dedupe: { startsWith: tag + ':' }, chatId } })) return; // Telegram bir yangilanishni qayta yuborishi mumkin
  const start = /^\/start(?:\s+(\d{8}))?$/.exec(text), link = await db.telegramLink.findUnique({ where: { chatId } });
  if (start) {
    if (!start[1]) return say(chatId, `${tag}:a`, 'Saytdagi Telegram bo‘limidan 8 xonali kod oling va /start KOD deb yuboring.');
    const recent = await db.telegramMessage.count({ where: { chatId, text: { startsWith: 'Kod noto' }, at: { gte: new Date(Date.now() - 600000) } } }); if (recent >= 5) return say(chatId, `${tag}:a`, 'Urinishlar ko‘p. 10 daqiqadan keyin qayta urinib ko‘ring.');
    const used = await db.telegramCode.updateMany({ where: { code: start[1], usedAt: null, expiresAt: { gt: now() } }, data: { usedAt: now() } }); if (!used.count) return say(chatId, `${tag}:a`, 'Kod noto‘g‘ri yoki muddati tugagan.');
    const c = await db.telegramCode.findUniqueOrThrow({ where: { code: start[1] } }); await db.telegramLink.deleteMany({ where: { OR: [{ chatId }, { userId: c.userId }] } }); await db.telegramLink.create({ data: { userId: c.userId, chatId, settings: DEFAULTS } });
    return say(chatId, `${tag}:a`, 'Bog‘landi. Xabarlar hozircha o‘chiq, ularni saytda tanlaysiz. Buyruqlar: /test, /stop, /uzish');
  }
  if (!link) return say(chatId, `${tag}:a`, 'Hisob bog‘lanmagan. /start KOD yuboring.');
  if (text === '/stop') { await db.telegramLink.update({ where: { chatId }, data: { stoppedAt: now(), settings: { ...(link.settings as object), terms: false, daily: false, quiz: false, tasks: false, wrong: false, weekly: false } } }); return say(chatId, `${tag}:a`, 'Xabarlar to‘xtatildi.'); }
  if (text === '/uzish') { await unlink(link.userId); return say(chatId, `${tag}:a`, 'Hisob uzildi.'); }
  if (text === '/test') { const t = await createTest(link.userId, { source: 'VOCAB', mode: 'en2uz', count: 5, accept: true, title: 'Telegram mini-test' }); await db.telegramLink.update({ where: { chatId }, data: { openTest: t.id } }); return ask(link.userId, chatId, t.id, tag); }
  if (/^[a-d]$/i.test(text) && link.openTest) {
    const t = await testView(link.userId, link.openTest), i = t.items.find((x) => !x.my); if (!i || i.kind !== 'c') return ask(link.userId, chatId, link.openTest, tag); const o = i.options['ABCD'.indexOf(text.toUpperCase())]; if (!o) return say(chatId, `${tag}:a`, 'Bunday variant yo‘q.');
    const r = await answerTest(link.userId, link.openTest, { idx: i.idx, raw: o.id, timeMs: 0, mid: `tg:${u.update_id}`, channel: 'telegram' }), me = r.items[i.idx]; await say(chatId, `${tag}:r`, me.my?.correct ? 'To‘g‘ri.' : `Noto‘g‘ri. ${me.key && 'card' in me.key ? `${me.key.card!.term} — ${me.key.card!.uz}` : ''}`); return ask(link.userId, chatId, link.openTest, tag);
  }
  return say(chatId, `${tag}:a`, 'Tushunmadim. Buyruqlar: /test, /stop, /uzish');
}
export const quiet = (h: number, s: Settings) => (s.quietFrom === s.quietTo ? false : s.quietFrom > s.quietTo ? h >= s.quietFrom || h < s.quietTo : h >= s.quietFrom && h < s.quietTo);
export const hourIn = (d: Date, tz: string) => Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: tz }).format(d));
// Soatiga bir marta ishga tushadi: har tur kuniga bir xabar, jim vaqtda hech narsa
export async function daily() {
  let n = 0; for (const l of await db.telegramLink.findMany({ where: { stoppedAt: null }, include: { user: true } })) {
    const s = { ...DEFAULTS, ...(l.settings as object) } as Settings, tz = l.user.timezone, day = dayKey(now(), tz); if (quiet(hourIn(now(), tz), s)) continue;
    const put = async (k: string, text: string) => { await say(l.chatId, `${l.userId}:${k}:${day}`, text); n++; }, cards = await listCards(l.userId, {}), line = (c: (typeof cards)[number]) => `${c.term} — ${c.uz}`;
    if (s.terms) { const due = [...cards.filter((c) => c.my?.due), ...cards.filter((c) => !c.my)].slice(0, 10); if (due.length) await put('terms', `Bugungi terminlar:\n${due.map(line).join('\n')}`); }
    if (s.wrong) { const w = cards.filter((c) => c.my?.lastOk === false).slice(0, 10); if (w.length) await put('wrong', `Xato qilgan terminlaringiz:\n${w.map(line).join('\n')}`); }
    if (s.daily) { const k = Number(day.replace(/-/g, '')) % Math.max(1, cards.length); await put('daily', `Kun masalasi: ${cards[k].exampleEn.replace(/\$/g, '')}\nYechimi saytda: Lug‘at → ${cards[k].term}`); }
    if (s.quiz) await put('quiz', 'Bugungi mini-test: 5 savol. Boshlash uchun /test yuboring.');
    if (s.tasks) { const { myAssignments } = await import('./groups'), a = (await myAssignments(l.userId)).filter((x) => x.open && !x.done && x.dueAt.getTime() - now().getTime() < 2 * DAY); if (a.length) await put('tasks', `Muddati yaqin: ${a.map((x) => x.title).join(', ')}`); }
    if (s.weekly && new Date(day + 'T00:00:00Z').getUTCDay() === 0) { const c = await db.testAnswer.count({ where: { test: { userId: l.userId }, at: { gte: new Date(now().getTime() - 7 * DAY) } } }); await put('weekly', `Bu hafta ${c} ta javob berdingiz. Mavzular kesimi: saytdagi Statistika.`); }
  }
  return n;
}
