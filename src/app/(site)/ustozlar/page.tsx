import { Handout } from '@/components/tools';
import { skillList } from '@/server/lists';
export const metadata = { title: 'O‘qituvchilar uchun' }; export const dynamic = 'force-dynamic';
export default async function Page() { return <div className="narrow"><h1>Tarqatmani hozir yaratib ko‘ring</h1><p className="lead">10 savol, A va B variant, kalit va izohli yechimlar. Ro‘yxatdan o‘tish shart emas.</p><Handout demo skills={await skillList('MATH')} /><h2>Guruh bilan ishlash</h2><p>Kod bering, topshiriq biriktiring, kim qayerda adashganini ko‘ring. Bitta guruh va 5 o‘quvchi bepul.</p><div className="row"><a className="btn" href="/guruhlar">Guruh ochish</a><a className="btn ghost" href="/tarif">Teacher Pro</a></div></div>; }
