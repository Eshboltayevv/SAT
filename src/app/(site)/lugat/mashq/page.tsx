import { BOOKS } from '../../../../../content/books';
import { CARDS } from '../../../../../content/cards';
import { CardSession } from '@/components/vocab';
import { TestStarter } from '@/components/player';
import { findTerms } from '@/lib/srs';
export const metadata = { title: 'Lug‘at mashqi' };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const s = await searchParams, count = Math.min(100, Math.max(1, Number(s.count) || 10)), mode = s.mode ?? 'mix';
  let ids = s.ids?.split(',').slice(0, 100);
  if (s.matn) { const t = JSON.stringify(BOOKS.flatMap((b) => b.chapters).filter((c) => c.id === s.matn).map((c) => c.blocks)); ids = [...new Set(findTerms(t, CARDS).map((m) => m.card.id))]; }
  const scope = { list: s.list, topic: s.topic, ids };
  return <div className="narrow"><h1>{mode === 'card' ? 'Kartochkalar' : 'Lug‘at testi'}</h1>{mode === 'card' ? <CardSession query={{ ...scope, count }} /> : <TestStarter body={{ source: 'VOCAB', mode, scope, count }} />}</div>;
}
