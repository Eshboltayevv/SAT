// Saqlash muddati tugagan mehmonlar va eskirgan sessiyalarni o‘chiradi. Kunlik cron bilan ishga tushiring.
import 'dotenv/config';
import { db } from '../src/lib/db';
const days = Number(process.env.GUEST_RETENTION_DAYS ?? 90);
if (!(days >= 1)) throw new Error("GUEST_RETENTION_DAYS noto‘g‘ri");
const old = new Date(Date.now() - days * 86400000);
const s = await db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
const g = await db.user.deleteMany({ where: { isGuest: true, lastSeenAt: { lt: old } } });
console.log(`o‘chirildi: ${s.count} sessiya, ${g.count} mehmon`);
const { cleanupExports } = await import('../src/server/export');
console.log(`o‘chirildi: ${await cleanupExports()} eskirgan hujjat`);
await db.$disconnect();
