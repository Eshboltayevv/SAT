// Savol banki importi: CSV yoki JSON. Avval tekshiruv, keyin faqat DRAFT sifatida yozish.
import { createHash } from 'node:crypto';
import type { Tx } from '../lib/db';
import { SKILLS } from '../lib/domain';
import { validateSpr } from '../lib/spr';
import type { Item } from '../../content/types';

const BANKS = ['DIAGNOSTIC', 'LESSON', 'REVIEW', 'EXAM'];
export const contentHash = (i: Pick<Item, 'passage' | 'stem' | 'choices'>) =>
  createHash('sha256').update([i.passage ?? '', i.stem, ...(i.choices ?? []).map((c) => c[0])].join('|').toLowerCase().replace(/\s+/g, ' ').trim()).digest('hex');

export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [[]];
  let cell = '', q = false;
  const s = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { rows.at(-1)!.push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1)!.push(cell); cell = ''; rows.push([]); }
    else cell += c;
  }
  rows.at(-1)!.push(cell);
  const [head, ...body] = rows.filter((r) => r.length > 1 || r[0] !== '');
  return body.map((r) => Object.fromEntries((head ?? []).map((h, i) => [h.trim(), r[i] ?? ''])));
}
export function parseItems(text: string): Item[] {
  const t = text.trim();
  if (t.startsWith('[')) return JSON.parse(t) as Item[];
  return parseCsv(t).map((r) => {
    const ch = ['A', 'B', 'C', 'D'].filter((l) => r[`choice_${l}`]).map((l) => [r[`choice_${l}`], r[`why_${l}`] ?? ''] as [string, string]);
    return {
      id: r.id, bank: r.bank as Item['bank'], skill: r.skill, diff: Number(r.difficulty) as Item['diff'], slot: r.slot ?? '', passage: r.passage || undefined, stem: r.stem,
      fig: r.figure_json ? JSON.parse(r.figure_json) : undefined, choices: ch.length ? ch : undefined, a: r.answer || undefined, values: r.values ? r.values.split('|') : undefined,
      en: r.solution_en, uz: r.solution_uz, hints: [r.hint_1 ?? '', r.hint_2 ?? ''],
    };
  });
}
export type Issue = { id: string; level: 'xato' | 'ogohlantirish'; text: string };
export function checkItems(items: Item[], knownHashes = new Map<string, string>()): Issue[] {
  const out: Issue[] = [];
  const ids = new Set<string>(), hashes = new Map(knownHashes);
  for (const [n, i] of items.entries()) {
    const id = i.id || `${n + 1}-qator`;
    const e = (text: string, level: Issue['level'] = 'xato') => out.push({ id, level, text });
    if (!i.id) e("id yo‘q");
    if (ids.has(i.id)) e('id takrorlangan');
    ids.add(i.id);
    if (!BANKS.includes(i.bank)) e(`Noma’lum bank: ${i.bank}`);
    if (!SKILLS.some((s) => s[0] === i.skill)) e(`Noma’lum ko‘nikma: ${i.skill}`);
    if (![1, 2, 3].includes(i.diff)) e('Qiyinlik 1, 2 yoki 3 bo‘lsin');
    if (!i.stem) { e("Savol matni yo‘q"); continue; }
    if (!i.en || !i.uz) e("EN yoki UZ yechim yo‘q");
    if (['LESSON', 'REVIEW'].includes(i.bank) && !(i.hints?.[0] && i.hints?.[1])) e("Ishora yoki qadam yo‘q");
    if (/\b(shown|graph|table|figure|diagram)\b/i.test(i.stem) && /(the|in) (graph|table|figure|triangle)? ?(shows|shown|above|below)/i.test(i.stem) && !i.fig) e("Matnda rasm yoki jadval tilga olingan, lekin u yo‘q");
    if (i.choices) {
      if (i.choices.length !== 4) e('4 ta variant kerak');
      const k = 'ABCD'.indexOf(i.a ?? '-');
      if (k < 0 || !i.choices[k]) e(`Kalit noto‘g‘ri: ${i.a ?? "yo‘q"}`);
      if (new Set(i.choices.map((c) => c[0].trim().toLowerCase())).size !== i.choices.length) e('Bir xil variantlar bor');
      i.choices.forEach((c, j) => { if (j !== k && !c[1]) e(`${'ABCD'[j]} variant uchun xato sababi yo‘q`); });
    } else if (i.values?.length) {
      for (const v of i.values) if (validateSpr(v)) e(`Javob "${v}" yozish qoidasiga mos emas`);
      if (i.values.length === 1 && i.values[0].includes('/')) e("Kasr javob: muqobil shakllar avtomatik qabul qilinadi, tekshirib ko‘ring", 'ogohlantirish');
    } else e("Variantlar ham, son javob ham yo‘q");
    const h = contentHash(i);
    if (hashes.has(h) && hashes.get(h) !== i.id) e(`Dublikat: ${hashes.get(h)}`);
    hashes.set(h, i.id);
  }
  return out;
}
// Mavjud id kelsa yangi versiya ochiladi, eski natijalar eski versiyaga bog‘liq qoladi.
export async function writeItem(tx: Tx, i: Item, origin: string, isDemo = true, ownerId: string | null = null) {
  const s = SKILLS.find((x) => x[0] === i.skill)!;
  const hash = createHash('sha256').update(JSON.stringify([i.passage, i.stem, i.fig, i.choices, i.a, i.values, i.en, i.uz, i.hints, i.skill, i.diff, i.slot])).digest('hex').slice(0, 16) + ':' + contentHash(i);
  await tx.question.upsert({ where: { id: i.id }, create: { id: i.id, bank: i.bank, ownerId }, update: { bank: i.bank } });
  const cur = await tx.questionVersion.findFirst({ where: { questionId: i.id }, orderBy: { version: 'desc' } });
  if (cur?.contentHash === hash) return { changed: false, id: cur.id };
  // Nashr qilingan versiya yangisi tasdiqlanguncha amalda qoladi
  const keep = await tx.questionVersion.count({ where: { questionId: i.id, isCurrent: true, status: 'PUBLISHED' } });
  if (!keep) await tx.questionVersion.updateMany({ where: { questionId: i.id }, data: { isCurrent: false } });
  const v = await tx.questionVersion.create({ data: {
    questionId: i.id, version: (cur?.version ?? 0) + 1, isCurrent: !keep, section: s[1], domain: s[2], skillCode: i.skill, difficulty: i.diff, type: i.choices ? 'MC' : 'SPR', slot: i.slot ?? '',
    passage: i.passage ?? null, stem: i.stem, figure: i.fig, answer: i.choices ? { label: i.a } : { values: i.values }, solutionEn: i.en, solutionUz: i.uz, hints: i.hints ?? ['', ''], origin, contentHash: hash, isDemo,
    choices: { create: (i.choices ?? []).map((c, j) => ({ label: 'ABCD'[j], text: c[0], whyUz: c[1] })) },
  } });
  return { changed: true, id: v.id };
}
export const hashOf = (stored: string) => stored.split(':')[1];
