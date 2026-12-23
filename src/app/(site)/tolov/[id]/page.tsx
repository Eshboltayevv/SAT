import { notFound } from 'next/navigation';
import { Act } from '@/components/forms';
import { db } from '@/lib/db';
import { PLANS, uzs, type PlanId } from '@/lib/domain';
import { getUser } from '@/server/auth';
export const metadata = { title: "Sinov to‘lovi" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const u = await getUser(), o = u && await db.paymentOrder.findFirst({ where: { id: (await params).id, userId: u.id }, include: { sub: true } }); if (!o) notFound();
  const S: Record<string, string> = { PENDING: 'Kutilmoqda', PAID: "To‘langan", CANCELED: 'Bekor qilingan', REFUNDED: 'Qaytarilgan' };
  return <div className="narrow"><h1>Sinov to‘lovi</h1><p className="notice"><b>Haqiqiy pul yechilmaydi.</b> Bu lokal kassa Click yoki Payme o‘rnida turadi va xuddi shunday imzolangan hodisa yuboradi.</p>
    <table><tbody><tr><td>Tarif</td><td>{PLANS[o.plan as PlanId].name}, {PLANS[o.plan as PlanId].days} kun</td></tr><tr><td>Summa</td><td>{uzs(o.amountUzs)}</td></tr><tr><td>Holat</td><td><b>{S[o.status]}</b></td></tr>{o.sub && <tr><td>Obuna</td><td>{o.sub.status === 'ACTIVE' ? `${o.sub.endsAt.toISOString().slice(0, 10)} gacha` : 'Yopilgan'}</td></tr>}</tbody></table>
    <div className="row">{o.status === 'PENDING' && <><Act path="pay/sandbox" body={{ orderId: o.id, type: 'PAID' }}>Sinov to‘lovini tasdiqlash</Act><Act path="pay/sandbox" body={{ orderId: o.id, type: 'CANCELED' }} cls="btn ghost">Bekor qilish</Act></>}{o.status === 'PAID' && <><a className="btn" href="/kurs">Darslarga o‘tish</a><Act path="pay/sandbox" body={{ orderId: o.id, type: 'REFUNDED' }} cls="btn ghost" confirm="Ha, qaytarilsin">Qaytarishni sinash</Act></>}{['CANCELED', 'REFUNDED'].includes(o.status) && <a className="btn" href="/tarif">Tariflarga qaytish</a>}</div></div>;
}
