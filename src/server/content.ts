import { db } from '../lib/db';
import { DAY } from '../lib/domain';
import { can, skillCap } from './access';
import type { Figure } from '../../content/types';

export const isDemoMode = () => process.env.CONTENT_MODE !== 'live';
// live rejimda faqat inson ekspert tasdiqlagan (PUBLISHED) kontent ko‘rinadi
export const visible = () => (isDemoMode() ? { status: { not: 'RETIRED' as const } } : { status: 'PUBLISHED' as const });

type V = { id: string; section: string; skillCode: string; type: string; slot: string; passage: string | null; stem: string; figure: unknown; choices: { label: string; text: string }[] };
export type PublicQuestion = { id: string; section: string; type: string; passage: string | null; stem: string; figure: Figure | null; choices: { label: string; text: string }[]; slot?: string; skillCode?: string };
// Mijozga faqat shu maydonlar ketadi: kalit, yechim, ishora va sabablar hech qachon qo‘shilmaydi.
export function publicQuestion(v: V, meta = false): PublicQuestion {
  return {
    id: v.id, section: v.section, type: v.type, passage: v.passage, stem: v.stem, figure: v.figure as Figure | null,
    choices: [...v.choices].sort((a, b) => a.label.localeCompare(b.label)).map(({ label, text }) => ({ label, text })),
    ...(meta ? { slot: v.slot, skillCode: v.skillCode } : {}),
  };
}
type Full = Omit<V, 'choices'> & { answer: unknown; solutionEn: string; solutionUz: string; choices: { label: string; text: string; whyUz: string }[] };
export type Explained = PublicQuestion & { answer: { label?: string; values?: string[] }; solutionEn: string; solutionUz: string; whys: Record<string, string>; skillCode: string };
export const explained = (v: Full): Explained => ({
  ...publicQuestion(v), skillCode: v.skillCode, answer: v.answer as Explained['answer'], solutionEn: v.solutionEn, solutionUz: v.solutionUz,
  whys: Object.fromEntries(v.choices.map((c) => [c.label, c.whyUz])),
});

export async function activeSub(userId: string) {
  return db.subscription.findFirst({ where: { userId, status: 'ACTIVE', endsAt: { gt: new Date() } }, orderBy: { endsAt: 'desc' } });
}
export async function canUseSkill(userId: string, skillCode: string) {
  const free = await db.lesson.findFirst({ where: { skillCode, isFree: true } });
  return !!free || can(userId, skillCap(skillCode));
}
export const startOfDay = (d = new Date()) => new Date(Math.floor((d.getTime() + 5 * 3600e3) / DAY) * DAY - 5 * 3600e3); // Toshkent, UTC+5
