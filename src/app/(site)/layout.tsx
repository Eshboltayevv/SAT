import type { ReactNode } from 'react';
import Link from 'next/link';
import { Visit } from '@/components/forms';
import { Shell, TrackSwitch, type NavItem } from '@/components/nav';
import { on } from '@/server/access';
import { getUser } from '@/server/auth';
import { isDemoMode } from '@/server/content';
export default async function Site({ children }: { children: ReactNode }) {
  const u = await getUser(), teach = !!u && (u.usage === 'TEACH' || u.usage === 'BOTH' || u.role === 'TEACHER');
  const main: NavItem[] = [['/bugun', 'Bugun', 'bugun'], ['/kurs', 'Darslar', 'dars'], ...(on('vocab') ? ([['/lugat', 'Lug‘at', 'lugat']] as NavItem[]) : []), ...(on('tests') ? ([['/test', 'Mashq', 'mashq']] as NavItem[]) : []), ['/sinov', 'Imtihon', 'imtihon']];
  const group: NavItem[] = [...(teach && on('groups') ? ([['/guruhlar', 'Guruhlarim', 'guruh']] as NavItem[]) : []), ...(teach && on('pdf') ? ([['/pdf?tur=tarqatma', 'Tarqatmalar', 'varaq']] as NavItem[]) : []), ...(u?.role === 'TEACHER' ? ([['/oqituvchi', 'O‘quvchilarim', 'diag']] as NavItem[]) : []), ...(u?.role === 'ADMIN' || u?.role === 'REVIEWER' ? ([['/admin', 'Boshqaruv', 'admin']] as NavItem[]) : [])];
  const known = u && !u.isGuest;
  return <div className="app">
    {isDemoMode() && <div className="demo">Sinov versiyasi: savollarni ekspert hali tekshirmagan, to‘lovlar haqiqiy emas.</div>}
    <header className="top"><div className="wrap wide"><Link className="brand" href="/"><i>Z</i>Zina Prep</Link>{u ? <TrackSwitch track={u.track ?? 'COMPLETE'} /> : <nav aria-label="Sayt"><a href="/kurs">Darslar</a><a href="/tarif">Narxlar</a><a href="/ustozlar">O‘qituvchilarga</a></nav>}<span style={{ flex: 1 }} />{known ? <a className="me" href="/profil"><i>{(u.name ?? 'P').trim()[0]?.toUpperCase()}</i><span>{u.name ?? 'Profil'}</span></a> : <a className="btn small ghost" href="/kirish">Kirish</a>}</div></header>
    <Shell main={main} group={group}>{children}</Shell>
    <footer><div className="wrap"><p>Zina Prep mustaqil loyiha. SAT® College Board tashkilotining savdo belgisi. College Board bu sayt bilan bog‘liq emas va uni ma’qullamagan. Barcha savollar o‘zimizniki, natijalar rasmiy ball emas.</p><p><a href="/shartlar">Shartlar va maxfiylik</a> · <a href="/yordam">Yordam</a> · <a href="/ustozlar">O‘qituvchilar uchun</a></p></div></footer><Visit />
  </div>;
}
