import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImportForm, LinkForm, ReviewForm } from '@/components/forms';
import { Rich } from '@/components/rich';
import { Choices, Passage } from '@/components/question';
import { db } from '@/lib/db';
import { explained } from '@/server/content';
import { funnel } from '@/server/admin';
import { getUser } from '@/server/auth';
import { aiCost } from '@/server/ai';
import { Form } from '@/components/tools';
export const metadata = { title: 'Boshqaruv' };
const ST = [['DRAFT', 'Qoralama'], ['SME_REVIEW', 'Fan tekshiruvi'], ['LANG_RIGHTS_REVIEW', 'Til va huquq'], ['PUBLISHED', 'Nashr']] as const;
export default async function Page({ searchParams }: { searchParams: Promise<{ holat?: string; sahifa?: string }> }) {
  const u = await getUser(); if (u?.role !== 'ADMIN' && u?.role !== 'REVIEWER') return <div className="narrow"><h1>Boshqaruv</h1><p className="lead">Bu sahifa administrator yoki tekshiruvchi hisobi bilan ochiladi.</p><a className="btn" href="/kirish?next=/admin">Kirish</a></div>;
  const sp = await searchParams, status = ST.find((s) => s[0] === sp.holat)?.[0] ?? 'DRAFT', pageN = Math.max(0, Number(sp.sahifa) || 0);
  const admin = u.role === 'ADMIN';
  const [counts, rows, lessons, f, lic, audit, sample] = await Promise.all([
    db.questionVersion.groupBy({ by: ['status'], _count: true }), db.questionVersion.findMany({ where: { status }, include: { choices: true, reviews: { orderBy: { at: 'desc' } } }, orderBy: { questionId: 'asc' }, take: 10, skip: pageN * 10 }), db.lesson.findMany({ where: { status } }),
    admin ? funnel() : [], db.license.findMany({ include: { resources: { select: { title: true } } } }), admin ? db.auditLog.findMany({ orderBy: { at: 'desc' }, take: 15 }) : [], readFile(path.join(process.cwd(), 'content/import-namuna.csv'), 'utf8').catch(() => '')]);
  const ai = await aiCost();
  return <><h1>Boshqaruv</h1>
    {admin && <><h2>Oxirgi 30 kun</h2><p className="small-note">Noyob foydalanuvchilar. Ulush oldingi mos qadamga nisbatan hisoblanadi.</p><table><thead><tr><th>Qadam</th><th className="num">Soni</th><th className="num">Maxraj</th><th className="num">Ulush</th></tr></thead><tbody>{f.map((x) => <tr key={x.name}><td>{x.name}</td><td className="num">{x.value}</td><td className="num">{x.base ?? '—'}</td><td className="num">{x.base ? `${Math.round((x.value / x.base) * 100)}%` : '—'}</td></tr>)}</tbody></table></>}
    <h2>Kontent navbati</h2><div className="row">{ST.map(([k, t]) => <a key={k} className={`chip ${k === status ? 'on' : ''}`} style={{ textDecoration: 'none' }} href={`/admin?holat=${k}`}>{t} ({counts.find((c) => c.status === k)?._count ?? 0})</a>)}</div>
    {!rows.length && !lessons.length && <p className="notice">Bu bosqichda yozuv yo‘q.</p>}
    {lessons.map((l) => <article className="card" key={l.id}><p className="tag">Dars, {l.version}-versiya</p><a href={`/dars/${l.id}`}>{l.title}</a>{status !== 'PUBLISHED' && <ReviewForm kind="lesson" id={l.id} />}</article>)}
    {rows.map((q) => { const e = explained(q); return <details className="card" key={q.id}><summary><b>{q.questionId}</b> v{q.version}: <Rich>{q.stem}</Rich></summary><Passage q={e} />{q.type === 'MC' ? <Choices q={e} raw="" set={undefined as never} disabled result={e} /> : <p>Kalit: {e.answer.values?.join(', ')}</p>}<p><Rich>{q.solutionUz}</Rich></p><p className="en"><Rich>{q.solutionEn}</Rich></p><p className="small-note">Kelib chiqishi: {q.origin}</p>{q.reviews.map((r) => <p key={r.id} className="small-note">{r.at.toISOString().slice(0, 10)}: {r.reviewer}, {r.decision}. {r.note}</p>)}{status !== 'PUBLISHED' && <ReviewForm kind="question" id={q.id} />}</details>; })}
    <div className="row">{pageN > 0 && <a href={`/admin?holat=${status}&sahifa=${pageN - 1}`}>Oldingi</a>}{rows.length === 10 && <a href={`/admin?holat=${status}&sahifa=${pageN + 1}`}>Keyingi</a>}</div>
    {admin && <><h2>AI sarfi, 30 kun</h2><p>{ai.calls} so‘rov, {ai.errors} xato, taxminan ${ai.usd.toFixed(2)}.</p><h2>Ta’lim markazi ochish</h2><Form path="admin/org" label="Ochish" fields={[{ name: 'name', label: 'Markaz nomi', required: true }, { name: 'email', label: 'Boshqaruvchi emaili', type: 'email', required: true }, { name: 'maxTeachers', label: 'O‘qituvchi kvotasi', type: 'number', value: '5' }]} /><h2>Savol importi</h2><p>Avval tekshiruv ishlaydi. Xato bo‘lmasa savollar qoralama sifatida yoziladi.</p><ImportForm sample={sample} /><h2>O‘qituvchiga o‘quvchi biriktirish</h2><LinkForm /></>}
    <h2>Huquqlar reyestri</h2><div className="tbl"><table><thead><tr><th>Egasi</th><th>Litsenziya</th><th>Tijoriy</th><th>Yuklash</th><th>Dalil</th></tr></thead><tbody>{lic.map((l) => <tr key={l.id}><td>{l.owner}<br /><small>{l.resources.map((r) => r.title).join('; ')}</small></td><td>{l.license}</td><td>{l.commercialUse ? 'Ha' : "Yo‘q"}</td><td>{l.downloadAllowed ? 'Ha' : 'Yopiq'}</td><td>{l.evidence}</td></tr>)}</tbody></table></div>
    {admin && <><h2>Audit</h2>{audit.length ? <ul>{audit.map((a) => <li key={a.id} className="small-note">{a.at.toISOString().slice(0, 16).replace('T', ' ')}: {a.action}, {a.target.slice(0, 50)}</li>)}</ul> : <p>Yozuv yo‘q.</p>}</>}</>;
}
