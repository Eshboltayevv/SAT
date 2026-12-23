import { db } from '../lib/db';
import { PLANS, SKILLS, type Cap, type PlanId } from '../lib/domain';
import { ApiError, forbidden } from './http';

// Modulni o‘chirish: FEATURE_OFF="ai,telegram"
export const FEATURES = ['vocab', 'library', 'tests', 'pdf', 'mathonly', 'graph', 'groups', 'org', 'ai', 'scan', 'telegram', 'contest', 'catalog2'] as const;
export const on = (f: (typeof FEATURES)[number]) => !(process.env.FEATURE_OFF ?? '').split(',').map((x) => x.trim()).includes(f);
export function needFeature(f: (typeof FEATURES)[number]) { if (!on(f)) throw new ApiError(404, 'FEATURE_OFF', 'Bu bo‘lim hozir o‘chirilgan'); }

export async function capsOf(userId: string): Promise<Set<Cap>> {
  const subs = await db.subscription.findMany({ where: { userId, status: 'ACTIVE', startsAt: { lte: new Date() }, endsAt: { gt: new Date() } }, select: { plan: true } });
  const caps = new Set<Cap>(subs.flatMap((s) => (PLANS[s.plan as PlanId]?.caps ?? []) as Cap[]));
  if (await db.orgMember.findFirst({ where: { userId } })) (['teacher', 'math', 'vocab'] as Cap[]).forEach((c) => caps.add(c)); // markaz o‘qituvchisi
  return caps;
}
export const can = async (userId: string, ...any: Cap[]) => { const c = await capsOf(userId); return any.some((x) => c.has(x)); };
export async function need(userId: string, msg: string, ...any: Cap[]) { if (!(await can(userId, ...any))) throw forbidden(msg, 'PAYWALL'); }
export const sectionCap = (section: string): Cap => (section === 'MATH' ? 'math' : 'english');
export const skillCap = (skill: string) => sectionCap(SKILLS.find((s) => s[0] === skill)?.[1] ?? 'MATH');
// Sinov ketayotganda tarjima, AI, skaner, yechim, lug‘at izohi va eksport serverda yopiq
export async function noExam(userId: string) {
  const a = await db.attempt.findFirst({ where: { userId, kind: 'EXAM', status: 'OPEN' }, include: { modules: { orderBy: { step: 'desc' }, take: 1 } } });
  if (a?.modules[0] && !a.modules[0].submittedAt && a.modules[0].deadlineAt > new Date()) throw new ApiError(423, 'EXAM_OPEN', 'Sinov ketmoqda. Yordamchi vositalar sinov tugagach ochiladi');
}
