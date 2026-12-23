// Lug‘at takrorlashi: 1, 3, 7, 14, 30 kun. Sana foydalanuvchi vaqt zonasidagi kalendar kuni (YYYY-MM-DD).
export const VOCAB_DAYS = [1, 3, 7, 14, 30];
export const MASTERED = 4; // 14 kunlik oraliqdan ham mustaqil o‘tgan karta
const clock = globalThis as unknown as { __now?: number };
export const now = () => new Date(clock.__now ?? Date.now()); // testlar vaqtni shu yerdan boshqaradi
export function setNow(t?: number) { clock.__now = t; }
export function dayKey(d: Date, tz = 'Asia/Tashkent') {
  try { return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); } catch { return dayKey(d); }
}
export function addDays(key: string, n: number) { const [y, m, d] = key.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); }
export type Srs = { stage: number; dueOn: string | null; movedOn: string | null };
// Tekshirilgan javob. Bosqich kuniga ko‘pi bilan bir marta va faqat muddati kelganda oshadi.
export function graded(c: Srs, ok: boolean, today: string, independent = true): Srs {
  if (!ok) return { stage: 0, dueOn: addDays(today, 1), movedOn: today };
  if (!independent || c.movedOn === today || (c.dueOn && c.dueOn > today)) return c;
  const stage = c.stage + 1;
  return { stage, dueOn: addDays(today, VOCAB_DAYS[Math.min(stage, VOCAB_DAYS.length) - 1]), movedOn: today };
}
// O‘zini baholash bosqichni oshirmaydi. "Bilmayman" va "Takrorlayman" ertaga qaytaradi.
export function selfRated(c: Srs, rating: 1 | 2 | 3, today: string): Srs {
  if (rating === 3) return c.dueOn ? c : { ...c, dueOn: today };
  const t = addDays(today, 1);
  return rating === 1 ? { stage: 0, dueOn: t, movedOn: today } : { ...c, dueOn: c.dueOn && c.dueOn < t ? c.dueOn : t };
}
export const norm = (s: string) => s.toLowerCase().replace(/['`\u2018\u2019\u02BB\u02BC\u00B4\u201B]/g, '').replace(/\$|\\cdot|\.{2,}|[.,;:!?()"“”]/g, ' ').replace(/[-–—_]/g, ' ').replace(/\s+/g, ' ').trim();
export const normEn = (s: string) => norm(s).replace(/^(a|an|the) /, '');
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function shuffle<T>(xs: readonly T[], r: () => number): T[] { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Matndagi iboralarni eng uzunidan boshlab, so‘z chegarasida topadi.
export function findTerms<T extends { id: string; term: string }>(text: string, cards: T[]): { from: number; to: number; card: T }[] {
  const out: { from: number; to: number; card: T }[] = [];
  const pats = cards.flatMap((card) => card.term.split(' / ').map((t) => ({ card, t: t.replace(/ \.\.\. .*/, '') }))).filter((p) => p.t.length > 2).sort((a, b) => b.t.length - a.t.length);
  for (const { card, t } of pats) {
    const re = new RegExp(`(?<![A-Za-z$\\\\])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z])`, 'gi');
    for (const m of text.matchAll(re)) { const from = m.index, to = from + m[0].length; if ((text.slice(0, from).match(/\$/g) ?? []).length % 2) continue; if (!out.some((o) => from < o.to && to > o.from)) out.push({ from, to, card }); }
  }
  return out.sort((a, b) => a.from - b.from);
}
