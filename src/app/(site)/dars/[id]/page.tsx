import { notFound } from 'next/navigation';
import type { LessonDef } from '../../../../../content/blocks';
import { Blocks, Rich, Worked } from '@/components/rich';
import { TermText } from '@/components/terms';
import { CARDS } from '../../../../../content/cards';
import { LessonPractice } from '@/components/flows';
import { db } from '@/lib/db';
import { getUser } from '@/server/auth';
import { can, skillCap } from '@/server/access';
import { publicQuestion, visible } from '@/server/content';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const l = await db.lesson.findFirst({ where: { id: (await params).id, ...visible() }, include: { course: true } });
  if (!l) notFound();
  const c = l.content as unknown as LessonDef, u = await getUser();
  const head = <><p className="tag">{l.title}</p><h1>{c.goal.replace(/\.$/, '')}</h1><p className="meta"><span>{c.minutes} daqiqa</span><span>Oldingi bilim: <Rich>{c.prior}</Rich></span></p></>;
  if (!l.isFree && !(u && await can(u.id, skillCap(l.skillCode)))) return <div className="narrow">{head}<div className="notice"><p>Bu dars fan tarifida ochiladi.</p><a className="btn small" href="/tarif">Tariflarni ko‘rish</a></div></div>;
  const qs = await db.questionVersion.findMany({ where: { isCurrent: true, questionId: { startsWith: `${c.prefix}-` }, question: { bank: 'LESSON' }, ...visible() }, include: { choices: true }, orderBy: { questionId: 'asc' } });
  const by = (s: string) => qs.filter((q) => q.slot === s).map((q) => publicQuestion(q));
  return <div className="narrow">{head}
    <h2 style={{ marginTop: 22 }}>Besh atama</h2><ul className="terms">{c.terms.map(([en, uz]) => <li key={en}><b className="en">{en}</b><span><Rich>{uz}</Rich></span></li>)}</ul>
    {CARDS.some((x) => x.lessonId === l.id || x.topic === 'Taqqoslash va tengsizlik') && l.course && <><h2>Shu darsdagi iboralar</h2><p>Iborani bosing: tarjima, talaffuz va misol chiqadi.</p><ul className="en">{[...CARDS.filter((x) => x.lessonId === l.id).slice(0, 5), ...(l.courseId === 'math-core' ? CARDS.filter((x) => ['at-least', 'at-most'].includes(x.id)) : [])].map((x) => <li key={x.id}><TermText>{x.exampleEn}</TermText></li>)}</ul></>}
    <h2>Tushuntirish</h2><Blocks blocks={c.explain} />
    <h2>Yechilgan misollar</h2>{c.examples.map((e, i) => <Worked key={i} n={i + 1} {...e} />)}
    <LessonPractice lessonId={l.id} guided={by('guided')} indep={by('indep')} final={by('final')} /></div>;
}
