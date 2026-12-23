import { getUser } from '@/server/auth';
import { errorList } from '@/server/learn';
import { ErrorCard } from '@/components/question';
import { CAUSES } from '@/lib/domain';
export const metadata = { title: 'Xatolar daftari' };
export default async function Page() {
  const u = await getUser(), rows = u ? await errorList(u.id) : [], now = Date.now();
  if (!rows.length) return <div className="narrow"><h1>Xatolar daftari bo‘sh</h1><p className="lead">Diagnostika, mashq yoki sinovdagi noto‘g‘ri javoblar shu yerga tushadi.</p><a className="btn" href={u ? '/mashq' : '/diagnostika'}>{u ? 'Mashq qilish' : 'Diagnostikani boshlash'}</a></div>;
  const open = rows.filter((r) => !r.resolved), top = CAUSES.map(([k, t]) => ({ t, n: rows.filter((r) => r.cause === k).length })).filter((x) => x.n).sort((a, b) => b.n - a.n);
  return <div className="narrow"><h1>Xatolar daftari</h1><p className="lead">{open.length} ochiq, {rows.length - open.length} yopilgan. Avval sababini belgilang, keyin o‘xshash savolni ishlang.</p>
    {top.length > 0 && <p className="rule">Eng ko‘p uchragan sabab: <b>{top[0].t}</b> ({top[0].n}).</p>}
    {rows.map((e) => <ErrorCard key={e.id} e={e} now={now} />)}</div>;
}
