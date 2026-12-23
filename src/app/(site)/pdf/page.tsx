import { BOOKS } from '../../../../content/books';
import { Handout, PersonalPdf } from '@/components/tools';
import { skillList } from '@/server/lists';
export const metadata = { title: 'PDF va tarqatmalar' };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const s = await searchParams, own = s.tur !== 'tarqatma';
  return <div className="narrow"><h1>PDF va tarqatmalar</h1><div className="row"><a className={`chip ${own ? 'on' : ''}`} style={{ textDecoration: 'none' }} href="/pdf">O‘zim uchun</a><a className={`chip ${own ? '' : 'on'}`} style={{ textDecoration: 'none' }} href="/pdf?tur=tarqatma">Guruh uchun tarqatma</a></div>
    {own ? <PersonalPdf books={BOOKS.map((b) => ({ id: b.id, title: b.title, chapters: b.chapters.map((c) => ({ id: c.id, title: c.title })) }))} list={s.list ?? ''} /> : <><p>Uchta alohida fayl chiqadi: o‘quvchi varaqasi, kalit va izohli yechimlar.</p><Handout skills={await skillList()} /></>}</div>;
}
