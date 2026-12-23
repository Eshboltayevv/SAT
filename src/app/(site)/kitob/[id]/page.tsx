import { notFound } from 'next/navigation';
import { BOOKS } from '../../../../../content/books';
import { BookView } from '@/components/bookview';
import { Reader } from '@/components/reader';
import { getUser } from '@/server/auth';
import { bookState, canRead, readable } from '@/server/books';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, b = BOOKS.find((x) => x.id === id); if (!b) notFound();
  const u = await getUser(), full = await canRead(u?.id, id), chapters = readable(id, full), st = u ? await bookState(u.id, id) : { blockId: null, sections: [], percent: 0, notes: [] };
  return <div className="narrow"><h1>{b.title}</h1><p className="lead">{b.subtitle}</p><p className="meta"><span>{b.edition}-nashr</span><span>{b.level}</span><span>{b.lang}</span>{b.sample && <span className="due">Namuna: to‘liq kitob emas</span>}</p>
    <details className="card" open={!full}><summary>Mundarija</summary><ol>{b.chapters.map((c) => <li key={c.id}>{chapters.includes(c) ? <a href={`#${c.id}`}>{c.title}</a> : <>{c.title} <small className="small-note">tarifda</small></>}{st.sections.includes(c.id) && ' ✓'}</li>)}</ol>{b.planned.length > 0 && <p className="small-note">Rejada, hali yozilmagan: {b.planned.join(', ')}.</p>}</details>
    {full && <div className="row"><a className="btn small ghost" href="/pdf?tur=kitob">PDF: butun kitob, bob yoki sahifalar</a></div>}
    <Reader bookId={id} state={st} edition={b.edition} total={b.chapters.length}><BookView chapters={chapters} all={b.chapters} links /></Reader>
    {!full && <div className="notice"><p>Birinchi bob ochiq. Qolgan {b.chapters.length - 1} bob va PDF tegishli tarifda.</p><a className="btn small" href="/tarif">Tariflar</a></div>}</div>;
}
