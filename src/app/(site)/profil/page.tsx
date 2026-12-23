import { Act, DeleteAccount, ParentShare, ProfileForm } from '@/components/forms';
import { db } from '@/lib/db';
import { getUser } from '@/server/auth';
export const metadata = { title: 'Profil' };
export default async function Page() {
  const u = await getUser(); if (!u) return <div className="narrow"><h1>Profil hali yo‘q</h1><p className="lead">Diagnostikani boshlang yoki hisobingizga kiring.</p><div className="row"><a className="btn" href="/diagnostika">Diagnostika</a><a className="btn ghost" href="/kirish">Kirish</a></div></div>;
  const link = await db.parentLink.count({ where: { studentId: u.id, revokedAt: null, expiresAt: { gt: new Date() } } });
  return <div className="narrow"><h1>Profil</h1>{u.isGuest && <div className="notice"><p>Siz mehmon sifatida ishlayapsiz. Natijalar faqat shu brauzerda ochiladi.</p><a className="btn small" href="/kirish?tab=yangi">Hisob ochish</a></div>}
    <ProfileForm name={u.name ?? ''} examDate={u.examDate?.toISOString().slice(0, 10) ?? ''} dailyMinutes={u.dailyMinutes} qualification={u.qualification ?? ''} staff={u.role !== 'STUDENT'} />
    <p><a href="/boshlash">Yo‘l, maqsad va ish rejimini o‘zgartirish</a></p><h2>Ota-onaga ko‘rsatish</h2><ParentShare active={link > 0} />
    {!u.isGuest && <><h2>Chiqish</h2><Act path="auth/logout" then="/" cls="btn ghost">Hisobdan chiqish</Act></>}<h2>Hisobni o‘chirish</h2><DeleteAccount /></div>;
}
