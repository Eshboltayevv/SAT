import { CARDS } from '../../../../content/cards';
import { VocabHome } from '@/components/vocab';
import { getUser } from '@/server/auth';
import { can } from '@/server/access';
export const metadata = { title: 'Lug‘at' };
export default async function Page() { const u = await getUser(), paid = !!(u && (await can(u.id, 'vocab'))); return <><h1>Lug‘at</h1><p className="lead">SAT savollarida ko‘p uchraydigan inglizcha iboralar. Avval kartochkani ko‘ring, keyin test ishlang.</p><VocabHome topics={[...new Set(CARDS.map((c) => c.topic))]} paid={paid} /></>; }
