import { Summary } from '@/components/summary';
import { db } from '@/lib/db';
import { studentSummary } from '@/server/admin';
import { getUser } from '@/server/auth';
export const metadata = { title: "O‘quvchilarim" };
export default async function Page() {
  const u = await getUser(); if (u?.role !== 'TEACHER') return <div className="narrow"><h1>O‘qituvchi bo‘limi</h1><p className="lead">Bu sahifa o‘qituvchi hisobi bilan ochiladi.</p><a className="btn" href="/kirish?next=/oqituvchi">Kirish</a></div>;
  const links = await db.teacherLink.findMany({ where: { teacherId: u.id } }), ss = await Promise.all(links.map((l) => studentSummary(l.studentId)));
  return <div className="narrow"><h1>O‘quvchilarim</h1><p className="lead">Faqat sizga biriktirilgan o‘quvchilar ko‘rinadi.</p>{ss.length ? ss.map((s) => <article className="card" key={s.id}><h2 style={{ marginTop: 0 }}>{s.name}</h2><Summary s={s} /></article>) : <p className="notice">Hali o‘quvchi biriktirilmagan. Administratorga murojaat qiling.</p>}</div>;
}
