import { notFound, redirect } from 'next/navigation';
import { Rich } from '@/components/rich';
import { Choices, Explanation, Passage } from '@/components/question';
import { db } from '@/lib/db';
import { skillName } from '@/lib/domain';
import { getUser } from '@/server/auth';
import { examReport } from '@/server/exam';
export const metadata = { title: 'Hisobot' };
const mm = (ms: number) => `${Math.floor(ms / 60000)} daq ${Math.round((ms % 60000) / 1000)} s`;
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const u = await getUser(), { id } = await params; if (!u) notFound();
  const r = await examReport(u.id, id).catch(() => notFound()); if (!r) redirect(`/sinov/${id}`);
  const x = r.result, next = await db.lesson.findMany({ where: { id: { in: x.next } } });
  return <div className="narrow"><h1>{x.total} savoldan {x.correct} tasi to‘g‘ri</h1><p className="meta"><span>Xato: {x.wrong}</span><span>Bo‘sh: {x.blank}</span><span>Savollarga ketgan vaqt: {mm(x.timeMs)}</span></p>
    <p className="notice">Bu xom natija. 400–1600 ball ko‘rsatmaymiz: taqqoslash ma’lumoti yig‘ilmaguncha bunday son taxmin bo‘ladi.</p>
    {next.length > 0 && <><h2>Keyingi darslar</h2><ol>{x.next.map((n) => next.find((l) => l.id === n)).map((l) => l && <li key={l.id}><a href={`/dars/${l.id}`}>{l.title}</a></li>)}</ol>{x.weak.some((w) => !next.some((l) => l.skillCode === w)) && <p className="small-note">Darsi hali yo‘q zaif ko‘nikmalar: {x.weak.filter((w) => !next.some((l) => l.skillCode === w)).map(skillName).join(', ')}. Ular uchun <a href="/kutubxona">Khan Academy</a>dan foydalaning.</p>}</>}
    <h2>Domenlar</h2><table><thead><tr><th>Domen</th><th className="num">To‘g‘ri</th><th className="num">Jami</th></tr></thead><tbody>{Object.entries(x.domains).map(([d, v]) => <tr key={d}><td lang="en">{d}</td><td className="num">{v.correct}</td><td className="num">{v.total}</td></tr>)}</tbody></table>
    <h2>Savollar va yechimlar</h2><p>Xato javoblar <a href="/xatolar">xatolar daftari</a>ga qo‘shildi.</p>
    {r.modules.map((m, k) => <section key={k}><h3>{m.section === 'MATH' ? 'Math' : 'Reading and Writing'}, {m.stage}-modul{m.stage === 2 ? ` (${m.variant === 'hard' ? 'murakkabroq' : 'osonroq'})` : ''}: {m.correct} / {m.total}</h3>
      <p className="small-note">{m.routing && `Birinchi modul ${Math.round(m.routing.pct * 100)}%, chegara ${m.routing.threshold * 100}%. `}{m.closedBy === 'timeout' && 'Vaqt tugagani uchun yopilgan.'}</p>
      {m.items.map((i, n) => <details key={i.q.id} className="card"><summary><b>{n + 1}.</b> {i.correct ? "To‘g‘ri" : i.correct === false ? "Noto‘g‘ri" : "Bo‘sh"} <span className="small-note">{skillName(i.q.skillCode)}, {mm(i.timeMs)}</span></summary><Passage q={i.q} /><p className="stem en"><Rich>{i.q.stem}</Rich></p>{i.q.type === 'MC' && <Choices q={i.q} raw={i.raw ?? ''} set={undefined as never} disabled result={i.q} />}{i.lateRaw && <p className="hint">Vaqt tugagandan keyin kelgan javob ({i.lateRaw}) hisobga olinmadi.</p>}<Explanation r={{ correct: i.correct === true, raw: i.raw, first: false, q: i.q }} /></details>)}</section>)}</div>;
}
