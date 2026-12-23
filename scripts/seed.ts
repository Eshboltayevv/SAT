import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import { db } from '../src/lib/db';
import { DEMO_CONFIG, MATH_DEMO_CONFIG, SKILLS } from '../src/lib/domain';
import { checkItems, writeItem } from '../src/server/import';
import { MATH } from '../content/questions-math';
import { MATH2 } from '../content/questions-math2';
import { CARDS } from '../content/cards';
import { RW } from '../content/questions-rw';
import { COURSES, LESSONS } from '../content/lessons';
import { LICENSES, RESOURCES as EXT } from '../content/library';
import { BOOKS } from '../content/books';
import { existsSync, readFileSync } from 'node:fs';
import { hashPassword } from '../src/server/password';

const pagesOf = (): Record<string, number> => (existsSync('storage/pages.json') ? JSON.parse(readFileSync('storage/pages.json', 'utf8')) : {});
export async function seed() {
  const pg = pagesOf(), own = { lic: 'own', author: 'Zina Prep', url: '', checked: '2026-12-23' };
  const RESOURCES: typeof EXT = [...BOOKS.map((b) => ({ ...own, id: b.id, title: b.title, lang: b.lang, level: b.level, edition: `${b.edition}, ${pg[b.id] ?? '?'} bet`, section: b.id === 'oqish-grammatika' ? ('RW' as const) : ('MATH' as const), fits: b.subtitle, price: 'Tarifda', readUrl: `/kitob/${b.id}`, file: `${b.id}.pdf`, access: 'paid' as const })), { ...own, id: '50-ibora', title: '50 muhim ibora', lang: 'O‘zbek + ingliz', level: 'Boshlang‘ich', edition: `0.1, ${pg['50-ibora'] ?? '?'} bet`, section: 'MATH', fits: 'Math darslari', price: 'Bepul', readUrl: '/50-ibora', file: '50-ibora.pdf', access: 'open' }, ...EXT.filter((r) => r.lic !== 'own')];
  const items = [...MATH, ...MATH2, ...RW];
  const errs = checkItems(items).filter((i) => i.level === 'xato');
  if (errs.length) throw new Error('Kontent xatolari:\n' + errs.map((e) => `${e.id}: ${e.text}`).join('\n'));
  for (const [code, section, domain, nameUz, nameEn, prereq] of SKILLS) {
    const data = { section, domain, nameUz, nameEn, prereq };
    await db.skill.upsert({ where: { code }, create: { code, ...data }, update: data });
  }
  for (const c of COURSES) await db.course.upsert({ where: { id: c.id }, create: c, update: c });
  for (const l of LESSONS) {
    const { id, course, skill, title, position, isFree, ...content } = l;
    const data = { courseId: course, skillCode: skill, title, position, isFree, content: JSON.parse(JSON.stringify(content)) };
    await db.lesson.upsert({ where: { id }, create: { id, ...data }, update: data });
  }
  await db.$transaction(async (tx) => { for (const i of items) await writeItem(tx, i, "Zina Prep original matni, AI yordamida yozilgan qoralama"); }, { timeout: 60000 });
  const form = { title: "Qisqa adaptiv sinov (demo)", isShort: true, config: DEMO_CONFIG };
  await db.examForm.upsert({ where: { id: 'demo-qisqa' }, create: { id: 'demo-qisqa', ...form }, update: form });
  for (const [section, letter] of [['RW', 'XR'], ['MATH', 'XM']] as const)
    for (const [variant, n, stage] of [['base', 1, 1], ['easy', 2, 2], ['hard', 3, 2]] as const) {
      const id = `demo-${section}-${variant}`;
      await db.module.upsert({ where: { id }, create: { id, formId: 'demo-qisqa', section, stage, variant }, update: {} });
      const vs = await db.questionVersion.findMany({ where: { isCurrent: true, questionId: { startsWith: letter + n } }, orderBy: { questionId: 'asc' } });
      await db.moduleItem.deleteMany({ where: { moduleId: id } });
      await db.moduleItem.createMany({ data: vs.map((v, position) => ({ moduleId: id, position, versionId: v.id })) });
    }
  // Math Only: shu 10 savollik demo modullari. Complete demosi bilan umumiy, shuning uchun sahifa ko‘rilganini aytadi
  const mf = { title: 'Math Only: qisqa demo', isShort: true, config: MATH_DEMO_CONFIG };
  await db.examForm.upsert({ where: { id: 'math-qisqa' }, create: { id: 'math-qisqa', ...mf }, update: mf });
  for (const [variant, stage] of [['base', 1], ['easy', 2], ['hard', 2]] as const) {
    const id = `math-qisqa-${variant}`;
    await db.module.upsert({ where: { id }, create: { id, formId: 'math-qisqa', section: 'MATH', stage, variant }, update: {} });
    const src = await db.moduleItem.findMany({ where: { moduleId: `demo-MATH-${variant}` } });
    await db.moduleItem.deleteMany({ where: { moduleId: id } });
    await db.moduleItem.createMany({ data: src.map((x) => ({ moduleId: id, position: x.position, versionId: x.versionId })) });
  }
  const freeTopics = [CARDS[0].topic, CARDS[10].topic];
  for (const [position, c] of CARDS.entries()) { const { id, lessonId, ...r } = c, data = { ...r, lessonId: lessonId ?? null, position, isFree: freeTopics.includes(c.topic) }; await db.card.upsert({ where: { id }, create: { id, ...data }, update: data }); }
  for (const l of LICENSES) await db.license.upsert({ where: { id: l.id }, create: l, update: l });
  for (const [position, r] of RESOURCES.entries()) {
    const lic = LICENSES.find((l) => l.id === r.lic)!;
    const filePath = lic.downloadAllowed ? r.file ?? null : null; // huquq tasdiqlanmasa fayl biriktirilmaydi
    const data = { licenseId: r.lic, title: r.title, author: r.author, language: r.lang, level: r.level, edition: r.edition, section: r.section, fits: r.fits, price: r.price, sourceUrl: r.url, readUrl: r.readUrl ?? null, filePath, access: r.access, checkedAt: new Date(r.checked), position };
    await db.resource.upsert({ where: { id: r.id }, create: { id: r.id, ...data }, update: data });
  }
  const pass = process.env.SEED_DEMO_PASSWORD;
  if (pass && process.env.CONTENT_MODE !== 'live') {
    const mk = (email: string, name: string, role: 'STUDENT' | 'TEACHER' | 'REVIEWER' | 'ADMIN') =>
      db.user.upsert({ where: { email }, create: { email, name, role, isGuest: false, passwordHash: hashPassword(pass) }, update: { passwordHash: hashPassword(pass) } });
    await mk('admin@demo.uz', 'Demo administrator', 'ADMIN');
    const t = await mk('ustoz@demo.uz', "Demo o‘qituvchi", 'TEACHER');
    const s = await mk('oquvchi@demo.uz', "Demo o‘quvchi", 'STUDENT');
    await db.teacherLink.upsert({ where: { teacherId_studentId: { teacherId: t.id, studentId: s.id } }, create: { teacherId: t.id, studentId: s.id }, update: {} });
  }
  if (process.env.CONTENT_MODE !== 'live') await demoGroups();
  console.log(`seed: ${items.length} savol, ${LESSONS.length} dars, ${RESOURCES.length} resurs, ${CARDS.length} karta`);
}
// Ikki guruhli sun’iy demo ma’lumot: ismlar o‘ylab topilgan, hisoblarga kirib bo‘lmaydi
async function demoGroups() {
  const t = await db.user.findUnique({ where: { email: 'ustoz@demo.uz' } });
  if (!t || (await db.group.findUnique({ where: { id: 'demo-guruh-1' } }))) return;
  const qs = await db.questionVersion.findMany({ where: { isCurrent: true, skillCode: 'M.PSD.PCT', type: 'MC', question: { bank: 'LESSON' } }, orderBy: { questionId: 'asc' }, take: 5 }), items = qs.map((q) => ({ k: 'q', v: q.id, order: ['A', 'B', 'C', 'D'] })), day = 86400000, at = Date.now();
  for (const g of [1, 2]) {
    await db.group.create({ data: { id: `demo-guruh-${g}`, ownerId: t.id, name: `Demo guruh ${g} (sun’iy ma’lumot)` } });
    const a = await db.assignment.create({ data: { groupId: `demo-guruh-${g}`, title: 'Foiz: demo topshiriq', kind: 'TEST', items, studentIds: [], startsAt: new Date(at - 5 * day), dueAt: new Date(at - 2 * day), reveal: 'AFTER_DUE' } });
    for (let i = 1; i <= 4; i++) {
      const u = await db.user.create({ data: { name: `Demo o‘quvchi ${g}.${i}`, isGuest: false } }); await db.groupMember.create({ data: { groupId: `demo-guruh-${g}`, studentId: u.id } });
      if (i === 4) continue; // topshirmagan o‘quvchi ham ko‘rinsin
      await db.practiceTest.create({ data: { userId: u.id, source: 'QUESTIONS', mode: 'assignment', title: a.title, seed: 0, config: { reveal: 'end', count: items.length }, items, status: 'DONE', assignmentId: a.id, isLate: i === 3, startedAt: new Date(at - 3 * day), finishedAt: new Date(at - (i === 3 ? 1 : 3) * day), answers: { create: qs.map((q, idx) => { const key = (q.answer as { label: string }).label, ok = (idx + i + g) % 3 !== 0; return { idx, versionId: q.id, raw: ok ? key : key === 'A' ? 'B' : 'A', isCorrect: ok, timeMs: 30000 + idx * 4000, mutationId: `demo${idx}` }; }) } } });
    }
  }
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) { await seed(); await db.$disconnect(); }
