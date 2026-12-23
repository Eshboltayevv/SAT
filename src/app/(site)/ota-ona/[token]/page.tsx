import { Summary } from '@/components/summary';
import { db } from '@/lib/db';
import { studentSummary } from '@/server/admin';
import { sha } from '@/server/auth';
export const metadata = { title: "O‘quvchi natijalari" };
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const l = await db.parentLink.findUnique({ where: { tokenHash: sha((await params).token) } });
  if (!l || l.revokedAt || l.expiresAt < new Date()) return <div className="narrow"><h1>Havola ishlamaydi</h1><p className="lead">O‘quvchi ruxsatni bekor qilgan yoki muddati tugagan. Undan yangi havola so‘rang.</p></div>;
  const s = await studentSummary(l.studentId); return <div className="narrow"><h1>{s.name ?? "O‘quvchi"}ning natijalari</h1><Summary s={s} /></div>;
}
