import { db } from '../lib/db';
import { DAY } from '../lib/domain';
import { audit, type CurrentUser } from './auth';
import { checkItems, hashOf, parseItems, writeItem } from './import';
import { bad, notFound } from './http';

const NEXT = { DRAFT: 'SME_REVIEW', SME_REVIEW: 'LANG_RIGHTS_REVIEW', LANG_RIGHTS_REVIEW: 'PUBLISHED' } as const;
// Qoralama → fan mutaxassisi → til va huquq → nashr. Har tasdiqni malakasi yozilgan inson beradi.
export async function reviewStep(user: CurrentUser, b: { kind: 'question' | 'lesson'; id: string; decision: 'approve' | 'reject'; note: string; human: boolean }) {
  if (!b.human) throw bad("Tasdiqni AI emas, inson mutaxassis berishi kerak: belgini qo‘ying", 'HUMAN_REQUIRED');
  if (!user.qualification) throw bad("Avval profilda malakangizni yozing (masalan: matematika o‘qituvchisi, 8 yil)", 'NO_QUALIFICATION');
  const row = b.kind === 'question' ? await db.questionVersion.findUnique({ where: { id: b.id } }) : await db.lesson.findUnique({ where: { id: b.id } });
  if (!row) throw notFound();
  if (row.status === 'PUBLISHED' || row.status === 'RETIRED') throw bad('Bu yozuv navbatda emas');
  const key = b.kind === 'question' ? { versionId: b.id } : { lessonId: b.id };
  if (row.status === 'LANG_RIGHTS_REVIEW' && b.decision === 'approve') {
    const prev = await db.review.findFirst({ where: { ...key, stage: 'SME_REVIEW', decision: 'approve' }, orderBy: { at: 'desc' } });
    if (prev?.reviewerId === user.id) throw bad("Ikki bosqichni ikki xil odam tasdiqlashi kerak", 'SAME_REVIEWER');
  }
  const status = b.decision === 'approve' ? NEXT[row.status] : 'DRAFT';
  await db.$transaction(async (tx) => {
    await tx.review.create({ data: { ...key, stage: row.status, decision: b.decision, reviewerId: user.id, reviewer: `${user.name} (${user.qualification})`, note: b.note } });
    if (b.kind === 'question') {
      const q = await tx.questionVersion.update({ where: { id: b.id }, data: { status, ...(status === 'PUBLISHED' ? { isCurrent: true, isDemo: false } : {}) } });
      if (status === 'PUBLISHED') await tx.questionVersion.updateMany({ where: { questionId: q.questionId, id: { not: q.id } }, data: { isCurrent: false } });
    } else await tx.lesson.update({ where: { id: b.id }, data: { status } });
  });
  await audit(user.id, `review.${b.decision}`, `${b.kind}:${b.id}`, { from: row.status, to: status });
  return { status };
}
export async function importItems(user: CurrentUser, text: string, commit: boolean) {
  let items;
  try { items = parseItems(text); } catch (e) { throw bad(`Faylni o‘qib bo‘lmadi: ${(e as Error).message}`); }
  if (!Array.isArray(items) || !items.length) throw bad("Savol topilmadi");
  if (items.length > 1000) throw bad('Bir martada 1000 tagacha savol');
  const known = new Map((await db.questionVersion.findMany({ where: { isCurrent: true }, select: { contentHash: true, questionId: true } })).map((v) => [hashOf(v.contentHash), v.questionId]));
  const issues = checkItems(items, known);
  const errors = issues.filter((i) => i.level === 'xato').length;
  let written = 0;
  if (commit && !errors) {
    await db.$transaction(async (tx) => { for (const i of items) if ((await writeItem(tx, i, `Import: ${user.name}`)).changed) written++; }, { timeout: 60000 });
    await audit(user.id, 'import', 'questions', { count: items.length, written });
  }
  return { count: items.length, issues, errors, written };
}
// Har ko‘rsatkichning maxraji oldingi qadam. Davr: oxirgi 30 kun, noyob foydalanuvchi.
export async function funnel(days = 30) {
  const since = new Date(Date.now() - days * DAY);
  const who = async (name: string) => new Set((await db.event.findMany({ where: { name, at: { gte: since }, userId: { not: null } }, distinct: ['userId'], select: { userId: true } })).map((e) => e.userId));
  const both = (a: Set<string | null>, b: Set<string | null>) => [...a].filter((x) => b.has(x)).length; // maxrajda bo‘lmagan odam suratga ham kirmaydi
  const visit = await db.event.count({ where: { name: 'visit', at: { gte: since } } });
  const [start, finish, lessonStart, lesson, pay, renew] = await Promise.all(['diag_start', 'diag_finish', 'lesson_start', 'lesson_finish', 'purchase', 'renewal'].map(who));
  const cohort = await db.user.findMany({ where: { createdAt: { gte: new Date(since.getTime() - 7 * DAY), lte: new Date(Date.now() - 7 * DAY) }, role: 'STUDENT' }, select: { createdAt: true, lastSeenAt: true } });
  const d7 = cohort.filter((u) => u.lastSeenAt.getTime() - u.createdAt.getTime() >= 7 * DAY).length;
  const paidBefore = await db.subscription.findMany({ where: { endsAt: { gte: since, lte: new Date() } }, distinct: ['userId'], select: { userId: true } });
  return [
    { name: 'Tashrif (seans)', value: visit, base: null }, { name: 'Diagnostikani boshlash', value: start.size, base: visit }, { name: 'Diagnostikani tugatish', value: both(finish, start), base: start.size },
    { name: 'Diagnostikadan keyin darsni boshlash', value: both(lessonStart, finish), base: finish.size }, { name: 'Darsni tugatish', value: both(lesson, lessonStart), base: lessonStart.size }, { name: '7-kun va undan keyin qaytish', value: d7, base: cohort.length },
    { name: "To‘lov", value: both(pay, finish), base: finish.size }, { name: 'Yangilash', value: renew.size, base: paidBefore.length },
  ];
}
export async function studentSummary(studentId: string) {
  const u = await db.user.findUniqueOrThrow({ where: { id: studentId }, select: { id: true, name: true, lastSeenAt: true } });
  const [mastery, lessons, exams, open] = await Promise.all([
    db.mastery.findMany({ where: { userId: studentId }, orderBy: { updatedAt: 'desc' } }),
    db.lessonProgress.findMany({ where: { userId: studentId }, include: { lesson: { select: { title: true } } } }),
    db.attempt.findMany({ where: { userId: studentId, kind: 'EXAM', status: 'DONE' }, orderBy: { finishedAt: 'desc' }, take: 5 }),
    db.reviewDue.groupBy({ by: ['cause'], where: { userId: studentId, resolvedAt: null }, _count: true }),
  ]);
  return { ...u, mastery, lessons, exams: exams.map((e) => ({ at: e.finishedAt!, r: e.result as { correct: number; total: number } })), causes: open.map((o) => ({ cause: o.cause, n: o._count })) };
}
