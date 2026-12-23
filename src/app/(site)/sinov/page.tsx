import { Act } from '@/components/forms';
import { db } from '@/lib/db';
import { FULL_CONFIG } from '@/lib/domain';
import { getUser } from '@/server/auth';
import { listForms, seenIn } from '@/server/exam';
import { on } from '@/server/access';
export const metadata = { title: 'Imtihon' };
export const dynamic = 'force-dynamic';
export default async function Page() {
  const u = await getUser(), all = await listForms(), forms = all.filter((f) => (f.id !== 'math-qisqa' || on('mathonly')) && (u?.track !== 'ENGLISH' || f.id !== 'math-qisqa')).sort((a, b) => (u?.track === 'MATH' ? Number(b.id.startsWith('math')) - Number(a.id.startsWith('math')) : 0));
  const seen = new Map(await Promise.all(forms.map(async (f) => [f.id, u ? await seenIn(u.id, f.id) : 0] as const)));
  const past = u ? await db.attempt.findMany({ where: { userId: u.id, kind: 'EXAM' }, orderBy: { startedAt: 'desc' }, take: 10 }) : [];
  const name: Record<string, string> = { RW: 'Reading and Writing', MATH: 'Math', BREAK: 'Tanaffus' };
  return <div className="narrow"><h1>Imtihon</h1><p className="lead">Haqiqiy imtihondagidek vaqt bilan ishlaysiz. Yordam va tarjima yo‘q, yechimlar oxirida ochiladi. Kompyuterda ishlash qulayroq.</p>
    {!forms.length && <p className="notice">Hozircha tasdiqlangan sinov yo‘q.</p>}
    {forms.map((f) => { const n = f.config.steps.reduce((a, s) => a + s.questions, 0), m = f.config.steps.reduce((a, s) => a + s.seconds, 0) / 60, open = past.some((p) => p.refId === f.id && p.status === 'OPEN'); return <article className="card" key={f.id}><h2 style={{ marginTop: 0 }}>{f.title}</h2>
      {f.isShort && <p className="rule">Bu qisqa demo: {n} savol, {m} daqiqa. {f.id === 'math-qisqa' ? 'Rasmiy Math bo‘limida 44 savol va 70 daqiqa bor.' : 'Rasmiy imtihonda 98 savol va 134 daqiqa ish vaqti bor.'} Natija SAT balini bildirmaydi.</p>}
      {seen.get(f.id)! > 0 && <p className="notice">Diqqat: bu formadagi {seen.get(f.id)} ta savolni avval ko‘rgansiz. Natija yangi sinov natijasi hisoblanmaydi.</p>}
      <p className="small-note">Boshlangach vaqt to‘xtamaydi.</p>
      <Act path="exam/start" body={{ formId: f.id }} then="/sinov/{id}">{open ? 'Davom ettirish' : 'Sinovni boshlash'}</Act>
      <details className="fold"><summary>Imtihon qanday tuzilgan</summary><table><thead><tr><th>Qism</th><th className="num">Savol</th><th className="num">Daqiqa</th></tr></thead><tbody>{f.config.steps.map((s, i) => <tr key={i}><td>{name[s.section]}{s.stage ? ` ${s.stage}` : ''}</td><td className="num">{s.questions}</td><td className="num">{s.seconds / 60}</td></tr>)}</tbody></table><p className="small-note">Birinchi modulda {f.config.routeThreshold * 100}% va undan ko‘p to‘g‘ri javob murakkabroq ikkinchi modulni ochadi. Bu bizning sinov qoidamiz, rasmiy algoritm emas. Boshlangach vaqt to‘xtamaydi.</p></details></article>; })}
    <h2>To‘liq sinov</h2><p>Rasmiy tuzilma: {FULL_CONFIG.steps.map((s) => `${name[s.section]}${s.stage ? ` ${s.stage}` : ''} ${s.seconds / 60} daqiqa`).join(', ')}. Bizda bunday to‘liq sinov hali tayyor emas. Hozircha <a href="https://satsuite.collegeboard.org/practice/practice-tests/bluebook" target="_blank" rel="noopener noreferrer">rasmiy Bluebook</a>dan foydalaning.</p>
    {past.length > 0 && <><h2>Urinishlaringiz</h2><ul>{past.map((p) => <li key={p.id}>{p.startedAt.toISOString().slice(0, 10)}: {p.status === 'DONE' ? <a href={`/hisobot/${p.id}`}>{(p.result as { correct: number }).correct} to‘g‘ri, hisobot</a> : <a href={`/sinov/${p.id}`}>tugallanmagan</a>}</li>)}</ul></>}</div>;
}
