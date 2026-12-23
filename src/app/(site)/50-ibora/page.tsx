import { CARDS } from '../../../../content/cards';
import { Rich, Table } from '@/components/rich';
import { getUser } from '@/server/auth';
export const metadata = { title: '50 muhim ibora' };
export default async function Page() { await getUser(); return <div className="narrow"><h1>SAT Math uchun 50 muhim ibora</h1><p className="lead">Masalani yecha olasiz, lekin sharti chalkashtiradimi? Avval shu iboralarni ko‘ring, keyin o‘zingizni tekshiring.</p><div className="row"><a className="btn" href="/lugat/mashq?mode=en2uz&count=10">10 ta tasodifiy savol</a><a className="btn ghost" href="/api/pdf/50-ibora">PDF yuklash</a></div><Table head={['Ibora', 'Ma’nosi', 'Yozuv']} rows={CARDS.slice(0, 50).map((c) => [`**${c.term}**`, c.uz, c.formula])} /><p><Rich>{'Keyingi qadam: xato qilgan iboralaringiz mavzusidagi dars.'}</Rich> <a href="/kurs">Darslar</a></p></div>; }
