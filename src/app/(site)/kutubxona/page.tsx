import { BOOKS } from '../../../../content/books';
import { db } from '@/lib/db';
import { getUser } from '@/server/auth';
import { bookState } from '@/server/books';
export const metadata = { title: 'Kutubxona' };
export const dynamic = 'force-dynamic';
const S: Record<string, string> = { BOTH: 'Ikkala fan', MATH: 'Math', RW: 'Reading and Writing', BASE: 'Tayanch' };
export default async function Page() {
  const rs = await db.resource.findMany({ include: { license: true }, orderBy: { position: 'asc' } });
  const Card = ({ r }: { r: (typeof rs)[number] }) => <article className="card"><p className="tag">{S[r.section]}</p><h3 style={{ marginTop: 0 }}>{r.title}</h3>
    <p className="meta"><span>{r.author}</span><span>{r.language}</span><span>{r.level}</span><span>Nashr: {r.edition}</span></p><p style={{ margin: 0 }}>Mos mavzu: {r.fits}<br />Narx: {r.price}</p>
    <div className="row">{r.readUrl && <a className="btn small" href={r.readUrl}>Saytda o‘qish</a>}{r.filePath && r.license.downloadAllowed && <a className="btn small ghost" href={`/api/pdf/${r.id}`}>PDF yuklash</a>}{r.sourceUrl && <a className="btn small ghost" href={r.sourceUrl} target="_blank" rel="noopener noreferrer">Manbaga o‘tish</a>}</div>
    <p className="small-note" style={{ margin: 0 }}>{r.license.owner}. Tekshirilgan: {r.checkedAt.toISOString().slice(0, 10)}</p></article>;
  const u = await getUser(), st = new Map(await Promise.all(BOOKS.map(async (b) => [b.id, u ? await bookState(u.id, b.id) : null] as const)));
  const ext = rs.filter((r) => r.licenseId !== 'own');
  return <><h1>Kutubxona</h1><p className="lead">Kursni tugatish uchun tashqi kitob sotib olish shart emas. Quyidagi manbalar qo‘shimcha.</p>
    <h2>O‘z kitoblarimiz</h2><div className="grid2">{BOOKS.map((b) => { const x = st.get(b.id), r = rs.find((q) => q.id === b.id); return <article className="card" key={b.id}><p className="tag">{b.level}. {b.lang}</p><h3 style={{ marginTop: 0 }}><a href={`/kitob/${b.id}`}>{b.title}</a></h3><p className="small-note">{b.subtitle}</p><p className="meta"><span>{b.chapters.length} bob</span><span>{b.edition}-nashr</span><span>Hozir {r?.edition.match(/\d+ bet/)?.[0] ?? '—'}, reja {b.planPages}</span>{b.sample && <span className="due">Namuna</span>}</p>{x && <div className="bar" title={`${x.percent}%`}><i style={{ width: `${x.percent}%` }} /></div>}<div className="row"><a className="btn small" href={`/kitob/${b.id}`}>{x?.blockId ? 'Davom etish' : 'Saytda o‘qish'}</a><a className="btn small ghost" href={`/api/pdf/${b.id}`}>PDF yuklash</a></div></article>; })}</div>
    <h2>Tashqi manbalar</h2><p>Bu saytlar bizniki emas. Rasmiy manbalarga hamma to‘lovsiz o‘ta oladi.</p><div className="grid2">{ext.map((r) => <Card key={r.id} r={r} />)}</div></>;
}
