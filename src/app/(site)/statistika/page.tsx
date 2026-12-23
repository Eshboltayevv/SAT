import { Act } from '@/components/forms';
import { db } from '@/lib/db';
import { getUser } from '@/server/auth';
import { badges, domainStats } from '@/server/social';
import { vocabStats } from '@/server/vocab';
export const metadata = { title: 'Statistika' };
export default async function Page() {
  const u = await getUser(), ds = u ? await domainStats(u.id) : []; if (!u || (!ds.length && !(await db.userCard.count({ where: { userId: u.id } })))) return <div className="narrow"><h1>Statistika hali bo‘sh</h1><p className="lead">Birinchi testdan keyin mavzular kesimi chiqadi.</p><a className="btn" href="/test">Test boshlash</a></div>;
  const v = await vocabStats(u.id), b = await badges(u.id), certs = await db.certificate.findMany({ where: { userId: u.id } });
  return <div className="narrow"><h1>Statistika</h1><p className="meta"><span>{b.streak} kun ketma-ket</span><span>Shu oy {b.month} kun</span></p>
    {ds.map((d) => <article className="card" key={d.domain}><h3 style={{ marginTop: 0 }}><span lang="en">{d.domain}</span>: {d.ok} / {d.answered}</h3>{d.enough ? <div className="bar"><i style={{ width: `${(d.ok / d.answered) * 100}%` }} /></div> : <p className="small-note">Xulosa uchun ma’lumot kam: kamida 8 ta javob kerak.</p>}<p className="meta"><span>Yangi savollarda {d.freshOk} / {d.fresh}</span><span>Takroriy {d.againOk} / {d.again}</span><span>Yordam bilan {d.helpedOk} / {d.helped}</span><span>Bo‘sh {d.blank}</span>{d.medianSec !== null && <span>Median vaqt {d.medianSec} s</span>}</p><a className="btn small ghost" href={`/test?section=${d.section}&domain=${encodeURIComponent(d.domain)}&count=5`}>Shu domendan mashq</a></article>)}
    <h2>Lug‘at</h2><table><tbody>{[['Yangi', v.fresh, 'new'], ['O‘rganilmoqda', v.learning, 'mine'], ['Bugun takrorlanadi', v.due, 'due'], ['O‘zlashtirilgan', v.mastered, 'mine']].map(([t, n, l]) => <tr key={t}><td>{t}</td><td className="num">{n}</td><td><a href={`/lugat/mashq?list=${l}&mode=mix&count=10`}>Mashq</a></td></tr>)}</tbody></table>
    <h2>Yutuqlar</h2><ul>{b.list.map(([t, ok]) => <li key={t}>{ok ? '✓ ' : '○ '}{t}</li>)}</ul><h2>Kurs sertifikati</h2><p>Ichki kurs uchun. Rasmiy SAT natijasi emas.</p>{certs.map((c) => <p key={c.code}><a href={`/sertifikat/${c.code}`}>Sertifikat: {c.course === 'math-core' ? 'Math' : 'Reading and Writing'}</a></p>)}<div className="row"><Act path="cert" body={{ course: 'math-core' }} then="/sertifikat/{code}" cls="btn small ghost">Math sertifikatini olish</Act></div></div>;
}
