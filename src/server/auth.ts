import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { db } from '../lib/db';
import { DAY } from '../lib/domain';
import { ApiError, bad, forbidden } from './http';
import { hashPassword, verifyPassword } from './password';

const COOKIE = 'zp_session';
export const sha = (s: string) => createHash('sha256').update(s).digest('hex');
export const token = () => randomBytes(32).toString('base64url');

export const getUser = cache(async () => {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const s = await db.session.findUnique({ where: { id: sha(t) }, include: { user: true } });
  if (!s || s.expiresAt < new Date()) return null;
  if (Date.now() - s.user.lastSeenAt.getTime() > DAY / 24) await db.user.update({ where: { id: s.userId }, data: { lastSeenAt: new Date() } });
  const { passwordHash: _, ...user } = s.user;
  return user;
});
export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getUser>>>;

export async function openSession(userId: string) {
  const t = token();
  const expiresAt = new Date(Date.now() + 60 * DAY);
  await db.session.create({ data: { id: sha(t), userId, expiresAt } });
  (await cookies()).set(COOKIE, t, { httpOnly: true, sameSite: 'lax', secure: process.env.COOKIE_SECURE === '1', path: '/', expires: expiresAt });
}
// Ro‘yxatdan o‘tmagan odam uchun mehmon yozuvi: shaxsiy ma’lumot so‘ralmaydi.
export async function ensureUser(): Promise<CurrentUser> {
  const u = await getUser();
  if (u) return u;
  const { passwordHash: _, ...g } = await db.user.create({ data: {} });
  await openSession(g.id);
  return g;
}
export async function requireUser() {
  const u = await getUser();
  if (!u) throw new ApiError(401, 'NO_SESSION', 'Avval diagnostika yoki darsni boshlang');
  return u;
}
export async function requireRole(...roles: string[]) {
  const u = await requireUser();
  if (!roles.includes(u.role)) throw forbidden();
  return u;
}

export async function register(b: { email: string; password: string; name: string; isMinor: boolean; guardianOk: boolean; terms: boolean }) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) throw bad("Email noto‘g‘ri");
  if (b.password.length < 8 || b.password.length > 200) throw bad("Parol kamida 8 belgi bo‘lsin");
  if (!b.terms) throw bad("Shartlarga rozilik kerak");
  if (b.isMinor && !b.guardianOk) throw bad("18 yoshgacha ota-ona yoki vasiy roziligi kerak");
  const email = b.email.toLowerCase();
  if (await db.user.findUnique({ where: { email } })) throw bad("Bu email bilan hisob bor. Kirish bo‘limidan foydalaning", 'EMAIL_TAKEN');
  const cur = await ensureUser();
  if (!cur.isGuest) throw bad('Siz allaqachon kirgansiz');
  await db.user.update({ where: { id: cur.id }, data: {
    email, name: b.name, passwordHash: hashPassword(b.password), isGuest: false, isMinor: b.isMinor,
    consents: { create: [{ kind: 'terms', granted: true, version: '2026-12-draft' }, ...(b.isMinor ? [{ kind: 'guardian', granted: true, version: '2026-12-draft' }] : [])] },
  } });
}
const DUMMY = hashPassword('dummy');
export async function login(email: string, password: string) {
  const u = await db.user.findUnique({ where: { email: email.toLowerCase() } });
  const ok = verifyPassword(password, u?.passwordHash ?? DUMMY);
  if (!u?.passwordHash || !ok) throw new ApiError(401, 'LOGIN', "Email yoki parol noto‘g‘ri");
  const g = await getUser();
  if (g?.isGuest) { // mehmon natijalarini hisobga ko‘chirish
    await db.attempt.updateMany({ where: { userId: g.id }, data: { userId: u.id } });
    const rows = await db.reviewDue.findMany({ where: { userId: g.id } });
    await db.reviewDue.createMany({ data: rows.map(({ id: _, ...r }) => ({ ...r, userId: u.id, seen: r.seen as object })), skipDuplicates: true });
    await db.user.delete({ where: { id: g.id } });
  }
  await openSession(u.id);
  return u;
}
export async function logout() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t) await db.session.deleteMany({ where: { id: sha(t) } });
  jar.delete(COOKIE);
}
export const audit = (actorId: string | null, action: string, target: string, detail: object = {}) =>
  db.auditLog.create({ data: { actorId, action, target, detail } });
export const track = (userId: string | null, name: string, utm?: object) => db.event.create({ data: { userId, name, utm } });
