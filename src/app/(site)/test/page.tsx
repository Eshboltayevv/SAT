import { Act } from '@/components/forms';
import { TestStarter } from '@/components/player';
import { TestBuilder } from '@/components/tools';
import { db } from '@/lib/db';
import { getUser } from '@/server/auth';
import { skillList } from '@/server/lists';
export const metadata = { title: 'Mashq' };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const s = await searchParams, u = await getUser();
  if (s.bob) return <div className="narrow"><h1>Bob testi</h1><TestStarter body={{ source: 'QUESTIONS', filter: { skills: (s.skills ?? '').split(',').filter(Boolean) }, count: Number(s.count) || 5, title: 'Bob testi' }} /></div>;
  const past = u ? await db.practiceTest.findMany({ where: { userId: u.id, assignmentId: null, contestId: null }, orderBy: { startedAt: 'desc' }, take: 10, select: { id: true, title: true, status: true, startedAt: true } }) : [];
  const tr = u?.track ?? 'COMPLETE', custom = ['skill', 'domain', 'section', 'count', 'adaptive'].some((k) => s[k]);
  const quick: [string, string, object][] = [...(tr !== 'ENGLISH' ? ([['Matematika', 'Turli mavzulardan aralash savollar', { filter: { section: 'MATH' } }]] as [string, string, object][]) : []), ...(tr !== 'MATH' ? ([['Ingliz tili', 'Reading and Writing savollari', { filter: { section: 'RW' } }]] as [string, string, object][]) : []), ['Zaif mavzularim', 'Ko‘p xato qilgan mavzularingizdan', { filter: tr === 'COMPLETE' ? {} : { section: tr === 'MATH' ? 'MATH' : 'RW' }, adaptive: true }]];
  return <div className="narrow"><h1>Mashq</h1><p className="lead">Tugmani bosing, 10 ta savol tayyor bo‘ladi. Har javobdan keyin yechimi ko‘rinadi.</p>
    <ul className="who">{quick.map(([t, w, b]) => <li key={t}><div><b>{t}</b><span>{w}</span></div><Act path="test/new" body={{ source: 'QUESTIONS', count: 10, reveal: 'now', accept: true, ...b }} then="/test/{id}">Boshlash</Act></li>)}</ul>
    <details className="fold" open={custom}><summary>Mavzu, qiyinlik va vaqtni o‘zim tanlayman</summary><TestBuilder skills={await skillList()} init={s} /></details>
    {past.length > 0 && <><h2>Oldingi testlar</h2><ul>{past.map((p) => <li key={p.id}><a href={`/test/${p.id}`}>{p.title}</a> <span className="small-note">{p.startedAt.toISOString().slice(0, 10)}, {p.status === 'DONE' ? 'yakunlangan' : 'davom etmoqda'}</span></li>)}</ul></>}</div>;
}
