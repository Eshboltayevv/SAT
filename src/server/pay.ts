// To‘lov: provayder adapteri → imzo tekshiruvi → idempotent hodisa → bitta obuna.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { db } from '../lib/db';
import { DAY, PLANS, type PlanId } from '../lib/domain';
import { audit, track } from './auth';
import { ApiError, bad, forbidden, notFound } from './http';

export type PayEvent = { eventId: string; orderId: string; type: 'PAID' | 'CANCELED' | 'REFUNDED'; amountUzs: number };
const safeEq = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export const sandboxOn = () => process.env.PAYMENTS_MODE === 'sandbox' && !!process.env.SANDBOX_SECRET;
export const sandbox = {
  id: 'sandbox',
  sign: (body: string) => createHmac('sha256', process.env.SANDBOX_SECRET!).update(body).digest('hex'),
  verify(body: string, signature: string | null): PayEvent {
    if (!sandboxOn()) throw forbidden("Sinov to‘lovi o‘chirilgan");
    if (!signature || !safeEq(this.sign(body), signature)) throw new ApiError(401, 'BAD_SIGNATURE', "Imzo noto‘g‘ri");
    const e = JSON.parse(body) as PayEvent;
    if (!['PAID', 'CANCELED', 'REFUNDED'].includes(e.type) || !e.eventId || !e.orderId) throw bad("Hodisa noto‘g‘ri");
    return e;
  },
};

// CLICK SHOP-API: Prepare (action=0) va Complete (action=1). Haqiqiy Click sandbox kabinetida hali sinalmagan.
export type ClickParams = Record<'click_trans_id' | 'service_id' | 'merchant_trans_id' | 'merchant_prepare_id' | 'amount' | 'action' | 'error' | 'sign_time' | 'sign_string', string>;
export const clickOn = () => !!(process.env.CLICK_SERVICE_ID && process.env.CLICK_SECRET_KEY);
export function clickSign(p: ClickParams, secret: string) {
  return createHash('md5').update(p.click_trans_id + p.service_id + secret + p.merchant_trans_id + (p.action === '1' ? p.merchant_prepare_id : '') + p.amount + p.action + p.sign_time).digest('hex');
}
export async function clickCallback(p: ClickParams) {
  const reply = (error: number, error_note: string, extra: object = {}) => ({ click_trans_id: p.click_trans_id, merchant_trans_id: p.merchant_trans_id, error, error_note, ...extra });
  if (!clickOn()) return reply(-8, 'Adapter is disabled');
  if (p.service_id !== process.env.CLICK_SERVICE_ID || !safeEq(clickSign(p, process.env.CLICK_SECRET_KEY!), p.sign_string ?? '')) return reply(-1, 'SIGN CHECK FAILED!');
  if (p.action !== '0' && p.action !== '1') return reply(-3, 'Action not found');
  const o = await db.paymentOrder.findFirst({ where: { id: p.merchant_trans_id, provider: 'click' } });
  if (!o) return reply(-5, 'Order does not exist');
  if (Number(p.amount) !== o.amountUzs) return reply(-2, 'Incorrect parameter amount');
  if (o.status === 'CANCELED' || o.status === 'REFUNDED') return reply(-9, 'Transaction cancelled');
  if (p.action === '0') return o.status === 'PAID' ? reply(-4, 'Already paid') : reply(0, 'Success', { merchant_prepare_id: o.id });
  if (p.merchant_prepare_id !== o.id) return reply(-6, 'Transaction does not exist');
  const failed = Number(p.error) < 0;
  await applyEvent('click', { eventId: `${p.click_trans_id}:${failed ? 'cancel' : 'complete'}`, orderId: o.id, type: failed ? 'CANCELED' : 'PAID', amountUzs: o.amountUzs });
  return failed ? reply(-9, 'Transaction cancelled') : reply(0, 'Success', { merchant_confirm_id: o.id });
}

export async function createOrder(user: { id: string; isGuest: boolean }, plan: string, provider: string) {
  const p = PLANS[plan as PlanId];
  if (!p || !p.price) throw bad("Tarif noto‘g‘ri");
  if (!p.open) throw bad("Mentor tarifi hali ochilmagan: mentor va jadval tasdiqlanishi kerak", 'PLAN_CLOSED');
  if (user.isGuest) throw forbidden("Xariddan oldin hisob oching: obuna shu hisobga bog‘lanadi", 'NEED_ACCOUNT');
  if (provider === 'sandbox' ? !sandboxOn() : !(provider === 'click' && clickOn())) throw bad("Bu to‘lov usuli ulanmagan", 'PROVIDER_OFF');
  const o = await db.paymentOrder.create({ data: { userId: user.id, plan, amountUzs: p.price, provider } });
  await track(user.id, 'checkout_start');
  return o;
}
export async function applyEvent(provider: string, e: PayEvent) {
  const out = await db.$transaction(async (tx) => {
    const [o] = await tx.$queryRaw<{ id: string; userId: string | null; plan: PlanId; amountUzs: number; status: string; provider: string }[]>`SELECT * FROM "PaymentOrder" WHERE id = ${e.orderId} FOR UPDATE`;
    if (!o || o.provider !== provider) throw notFound();
    if (await tx.paymentEvent.findUnique({ where: { provider_eventId: { provider, eventId: e.eventId } } })) return { duplicate: true, status: o.status, userId: o.userId, renewal: false };
    if (e.amountUzs !== o.amountUzs) throw bad("Summa buyurtmaga mos emas", 'AMOUNT');
    await tx.paymentEvent.create({ data: { provider, eventId: e.eventId, orderId: o.id, type: e.type, payload: e } });
    let status = o.status, renewal = false;
    if (e.type === 'PAID' && o.status === 'PENDING' && o.userId) {
      status = 'PAID';
      renewal = (await tx.subscription.count({ where: { userId: o.userId } })) > 0;
      const cur = await tx.subscription.findFirst({ where: { userId: o.userId, plan: o.plan, status: 'ACTIVE', endsAt: { gt: new Date() } }, orderBy: { endsAt: 'desc' } });
      const startsAt = cur?.endsAt ?? new Date();
      await tx.subscription.create({ data: { userId: o.userId, orderId: o.id, plan: o.plan, status: 'ACTIVE', startsAt, endsAt: new Date(startsAt.getTime() + PLANS[o.plan].days * DAY) } });
    } else if (e.type === 'CANCELED' && o.status === 'PENDING') status = 'CANCELED';
    else if (e.type === 'REFUNDED' && o.status === 'PAID') { status = 'REFUNDED'; await tx.subscription.updateMany({ where: { orderId: o.id }, data: { status: 'REFUNDED' } }); }
    await tx.paymentOrder.update({ where: { id: o.id }, data: { status } });
    return { duplicate: false, status, userId: o.userId, renewal };
  });
  if (!out.duplicate) {
    await audit(null, `payment.${e.type}`, e.orderId, { provider, eventId: e.eventId, status: out.status });
    if (out.status === 'PAID' && e.type === 'PAID') await track(out.userId, out.renewal ? 'renewal' : 'purchase');
  }
  return out;
}
// Lokal kassa tugmasi: haqiqiy provayder kabi imzolangan hodisa yasab, o‘sha tekshiruvdan o‘tkazadi
export async function sandboxAct(userId: string, orderId: string, type: PayEvent['type']) {
  const o = await db.paymentOrder.findFirst({ where: { id: orderId, userId, provider: 'sandbox' } });
  if (!o) throw notFound();
  if (!sandboxOn()) throw forbidden("Sinov to‘lovi o‘chirilgan");
  const body = JSON.stringify({ eventId: `${orderId}:${type}`, orderId, type, amountUzs: o.amountUzs } satisfies PayEvent);
  return applyEvent('sandbox', sandbox.verify(body, sandbox.sign(body)));
}
