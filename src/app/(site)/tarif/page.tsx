import { Act } from '@/components/forms';
import { PLANS, uzs } from '@/lib/domain';
import { getUser } from '@/server/auth';
import { db } from '@/lib/db';
import { on } from '@/server/access';
import { sandboxOn } from '@/server/pay';
export const metadata = { title: 'Narxlar' };
export const dynamic = 'force-dynamic';
export default async function Page() {
  const u = await getUser(), subs = u ? await db.subscription.findMany({ where: { userId: u.id, status: 'ACTIVE', endsAt: { gt: new Date() } }, orderBy: { endsAt: 'desc' } }) : [], own = new Set(subs.map((s) => s.plan)), v2 = on('catalog2'), pay = sandboxOn();
  return <><h1>Narxlar</h1><p className="lead">Diagnostika va reja bepul. Pullik tarif 30 kun ishlaydi va o‘zi uzaymaydi, pul avtomatik yechilmaydi.</p>
    {subs.map((s) => <p className="notice ok" key={s.id}>{PLANS[s.plan as 'SOLO'].name}: {s.endsAt.toISOString().slice(0, 10)} gacha.{(PLANS[s.plan as 'SOLO'] as { legacy?: boolean }).legacy && ' Avvalgi tarifingiz o‘z shartida ishlayveradi.'}</p>)}
    <div className="grid3">{(Object.keys(PLANS) as (keyof typeof PLANS)[]).filter((k) => k === 'FREE' || (v2 ? !(PLANS[k] as { legacy?: boolean }).legacy || own.has(k) : (PLANS[k] as { legacy?: boolean }).legacy)).map((k) => { const p = PLANS[k]; return <article className="card plan" key={k}><h2 style={{ marginTop: 0 }}>{p.name}</h2><p className="price">{uzs(p.price)}</p><p className="small-note">{p.days ? `${p.days} kun, bir martalik to‘lov` : 'Muddatsiz'}</p><ul>{p.items.map((i) => <li key={i}>{i}</li>)}</ul>
      {k === 'FREE' ? <a className="btn ghost" href="/diagnostika">Diagnostikani boshlash</a> : !p.open ? <p className="small-note">{k === 'CENTER' ? 'Shartnoma va kvotalar tasdiqlangach ochiladi.' : 'Mentor va jadval tasdiqlangach ochiladi.'}</p> : !pay ? <p className="small-note">Onlayn to‘lov hali ulanmagan.</p> : <Act path="pay/order" body={{ plan: k }} then="/tolov/{id}">{own.has(k) ? 'Yana 30 kun qo‘shish' : 'Tanlash'}</Act>}</article>; })}</div>
    <h2>Pulni qaytarish</h2><p>Narxlar sinov bosqichida. Qaytarish sharti ommaviy oferta huquqshunos tekshiruvidan o‘tgach e’lon qilinadi, unga qadar haqiqiy to‘lov qabul qilinmaydi.</p></>;
}
