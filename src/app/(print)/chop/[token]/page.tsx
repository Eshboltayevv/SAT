import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { CARDS } from '../../../../../content/cards';
import { BOOKS } from '../../../../../content/books';
import { BookView } from '@/components/bookview';
import { Passage } from '@/components/question';
import { Rich } from '@/components/rich';
import { PrintButton } from '@/components/tools';
import { db } from '@/lib/db';
import { findTerms, now } from '@/lib/srs';
import { getUser } from '@/server/auth';
import { canRead } from '@/server/books';
import { chopSecret, type VariantData } from '@/server/export';
import type { groupReport } from '@/server/groups';
export const metadata = { title: 'Zina Prep hujjati' };
export default async function Page({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ part?: string }> }) {
  const j = await db.exportJob.findUnique({ where: { token: (await params).token } }), part = (await searchParams).part ?? 'doc', own = (await headers()).get('x-chop') === chopSecret(), u = own ? null : await getUser();
  if (!j || j.expiresAt < now() || (!own && u?.id !== j.userId) || !(j.parts as string[]).includes(part)) notFound();
  let body: ReactNode;
  if (j.kind === 'book') { const d = j.data as { bookId: string; chapters: string[] }; if (!own && !(await canRead(j.userId, d.bookId))) notFound(); const b = BOOKS.find((x) => x.id === d.bookId)!, cs = b.chapters.filter((c) => d.chapters.includes(c.id)); body = <><header className="ptitle"><h1>{b.title}</h1><p>{b.subtitle}</p><p>{b.edition}-nashr. {b.sample ? 'Namuna: to‘liq kitob emas. ' : ''}Ekspert tekshiruvidan o‘tmagan.</p><h3>Mundarija</h3><ol>{cs.map((c) => <li key={c.id} value={b.chapters.indexOf(c) + 1}><a href={`#${c.id}`}>{c.title}</a></li>)}</ol></header><BookView chapters={cs} all={b.chapters} /></>; }
  else if (j.kind === 'terminlar') body = <Terms t={j.title} d={j.data as never} />;
  else if (j.kind === 'hisobot') body = <Report r={j.data as never} />;
  else body = <Sheets t={j.title} d={j.data as unknown as VariantData} part={part} />;
  return <main data-chop className="chop"><PrintButton />{body}</main>;
}
function Terms({ t, d }: { t: string; d: { layout: string; cut: number; cards: { id: string; term: string; uz: string; formula: string; exampleEn: string; solution: string }[] } }) {
  if (d.layout === 'cards') return <div className="cut">{d.cards.map((c) => <div key={c.id}><b className="en">{c.term}</b><hr /><span>{c.uz}</span><span className="en"><Rich>{c.formula}</Rich></span></div>)}</div>;
  const blank = d.layout === 'blank';
  return <><h1>{t}</h1><p>{d.cards.length} ta termin{d.cut > 0 ? `. Bepul rejada 20 tagacha, ${d.cut} tasi kirmadi` : ''}</p><table><thead><tr><th>№</th><th>Inglizcha</th><th>{blank ? 'O‘zbekcha (yozing)' : 'O‘zbekcha'}</th><th>{blank ? 'Yozuv (yozing)' : 'Yozuv'}</th>{!blank && <th>Misol va yechim</th>}</tr></thead><tbody>{d.cards.map((c, i) => <tr key={c.id} className={blank ? 'tall' : ''}><td>{i + 1}</td><td className="en"><b>{c.term}</b></td><td>{!blank && c.uz}</td><td className="en">{!blank && <Rich>{c.formula}</Rich>}</td>{!blank && <td className="en"><Rich>{c.exampleEn}</Rich> → <Rich>{c.solution}</Rich></td>}</tr>)}</tbody></table>{blank && <section className="newpage"><h2>Javoblar</h2><ol className="answers">{d.cards.map((c) => <li key={c.id}>{c.uz}, <Rich>{c.formula}</Rich></li>)}</ol></section>}</>;
}
function Sheets({ t, d, part }: { t: string; d: VariantData; part: string }) {
  const m = d.meta, uz = m.lang !== 'EN', H = ({ v, k }: { v: string; k: string }) => <header className="shead"><div><h1>{t}</h1><p>{k}{m.group ? `. ${uz ? 'Guruh' : 'Group'}: ${m.group}` : ''}{m.date ? `. ${uz ? 'Sana' : 'Date'}: ${m.date}` : ''}</p></div>{v && <b className="vcode" data-variant={v}>{uz ? 'Variant' : 'Version'} {v}</b>}</header>;
  const ansOf = (q: VariantData['variants'][0]['qs'][0]) => q.answer.label ?? q.answer.values!.join(' / ');
  if (part === 'key') return <>{d.variants.map((v) => <section className="newpage" key={v.code}><H v={v.code} k="O‘qituvchi kaliti" /><ol className="keys">{v.qs.map((q, i) => <li key={i} data-key={`${v.code}-${i + 1}-${ansOf(q)}`}><b>{ansOf(q)}</b></li>)}</ol></section>)}</>;
  if (part === 'solutions') return <>{d.variants.map((v) => <section className="newpage" key={v.code}><H v={v.code} k="Izohli yechimlar" />{v.qs.map((q, i) => <div className="pq" key={i}><p><b>{i + 1}.</b> <span className="en"><Rich>{q.stem}</Rich></span></p><p>Javob: <b>{ansOf(q)}</b>. <Rich>{q.solutionUz}</Rich></p>{q.choices.filter((c) => c.label !== q.answer.label).map((c) => <p key={c.label} className="small-note">{c.label}) <Rich>{q.whys[c.label] ?? ''}</Rich></p>)}</div>)}</section>)}</>;
  return <>{d.variants.map((v) => <section className="newpage" key={v.code}><H v={v.code} k={uz ? 'Ism: ______________________' : 'Name: ______________________'} />{uz && <p className="small-note">Har savolga bitta javob belgilang. Son javobda musbat 5, manfiy 6 belgigacha.</p>}
    {v.qs.map((q, i) => { const ts = m.lang === 'BOTH' ? findTerms(q.stem, CARDS).map((x) => x.card).filter((c, k, a) => a.indexOf(c) === k).slice(0, 3) : []; return <div className="pq" key={i} data-q={`${v.code}-${i + 1}`}><div className="prow"><b>{i + 1}.</b><div>{/* mijoz komponentiga faqat matn va rasm uzatiladi: kalit sahifa ma’lumotiga ham tushmasin */}<Passage q={{ id: q.id, section: q.section, type: q.type, passage: q.passage, stem: '', figure: q.figure, choices: [] }} /><p className="en" data-stem><Rich>{q.stem}</Rich></p>{ts.length > 0 && <p className="small-note">{ts.map((c) => `${c.term}: ${c.uz}`).join('; ')}</p>}{q.type === 'MC' ? <div className="popts">{q.choices.map((c) => <span key={c.label} className="en">{c.label}) <Rich>{c.text}</Rich></span>)}</div> : <p>{uz ? 'Javob' : 'Answer'}: ____________</p>}{m.workspace && <div className="work" />}</div></div></div>; })}
    {m.sheet && <div className="blank newpage"><H v={v.code} k={uz ? 'Javob blankasi. Ism: ______________________' : 'Answer sheet. Name: ______________________'} /><ol className="bubbles">{v.qs.map((q, i) => <li key={i} data-blank={`${v.code}-${i + 1}`}><b>{i + 1}</b>{q.type === 'MC' ? 'ABCD'.split('').map((l) => <i key={l}>{l}</i>) : <u />}</li>)}</ol></div>}</section>)}</>;
}
function Report({ r }: { r: Awaited<ReturnType<typeof groupReport>> }) { const d = (x: Date | string) => new Date(x).toISOString().slice(0, 16).replace('T', ' '); return <><h1>{r.a.title}</h1><p>Guruh: {r.group.name}. Muddat (UTC): {d(r.a.startsAt)} — {d(r.a.dueAt)}. Mezon: {{ BEST: 'eng yaxshi urinish', LAST: 'oxirgi urinish', FIRST: 'birinchi urinish' }[r.a.grading as 'BEST']}. Topshirmagan ish 0% hisoblanmaydi.</p><table><thead><tr><th>O‘quvchi</th><th>Holat</th><th>To‘g‘ri</th><th>Foiz</th><th>Daqiqa</th><th>Urinish</th></tr></thead><tbody>{r.rows.map((x) => <tr key={x.id}><td>{x.name}</td><td>{x.status}</td><td>{x.correct === null ? '—' : `${x.correct} / ${x.total}`}</td><td>{x.percent === null ? '—' : `${x.percent}%`}</td><td>{x.minutes ?? '—'}</td><td>{x.attempts}</td></tr>)}</tbody></table>{r.hard.length > 0 && <><h2>Savollar kesimi</h2><table><thead><tr><th>№</th><th>Savol</th><th>To‘g‘ri</th></tr></thead><tbody>{r.hard.map((h) => <tr key={h.idx}><td>{h.idx + 1}</td><td className="en"><Rich>{h.text}</Rich></td><td>{h.ok} / {h.n}</td></tr>)}</tbody></table></>}</>; }
