import { blockId, type Chapter } from '../../content/books';
import { Blocks, Rich } from './rich';
const nq = (c: Chapter) => c.blocks.reduce((n, b) => n + (typeof b === 'object' && 'q' in b ? b.q.length : 0), 0);
export function BookView({ chapters, all, links }: { chapters: Chapter[]; all: Chapter[]; links?: boolean }) {
  const start = (c: Chapter) => 1 + all.slice(0, all.indexOf(c)).reduce((n, x) => n + nq(x), 0);
  return <>{chapters.map((c) => { let n = start(c); return <section className="chapter" key={c.id} id={c.id} data-sec={c.id}><h2>{all.indexOf(c) + 1}. {c.title}</h2>{c.blocks.map((b) => { const from = n; if (typeof b === 'object' && 'q' in b) n += b.q.length; const id = blockId(c.id, b); return <div key={id} data-b={id}><Blocks blocks={[b]} numberFrom={from} /></div>; })}
      {links && <div className="row noprint"><button className="btn small ghost" data-read={c.id}>Bobni o‘qidim</button>{(c.skills.length > 0 || c.topics) && <a className="btn small" href={c.topics ? `/lugat/mashq?topic=${encodeURIComponent(c.topics[0])}&mode=mix&count=10` : `/test?bob=1&skills=${c.skills.join(',')}&count=5`}>Shu bobdan test</a>}<a className="btn small ghost" href={c.topics ? `/lugat/mashq?topic=${encodeURIComponent(c.topics[0])}&mode=card&count=10` : `/lugat/mashq?matn=${c.id}&count=10&mode=card`}>Terminlarini yodlash</a>{c.lesson && <a href={`/dars/${c.lesson}`}>Tegishli dars</a>}</div>}</section>; })}
    {chapters.some((c) => nq(c)) && <section className="chapter" id="javoblar"><h2>Javoblar</h2>{chapters.filter((c) => nq(c)).map((c) => <div key={c.id}><h3>{c.title}</h3><ol className="answers" start={start(c)}>{c.blocks.flatMap((b) => (typeof b === 'object' && 'q' in b ? b.q : [])).map((q, j) => <li key={j}><Rich>{q[1]}</Rich></li>)}</ol></div>)}</section>}</>;
}
