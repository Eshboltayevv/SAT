import { notFound } from 'next/navigation';
import { CARDS } from '../../../../../content/cards';
import { Act } from '@/components/forms';
import { AssignForm, Form } from '@/components/tools';
import { db } from '@/lib/db';
import { getUser } from '@/server/auth';
import { myGroup } from '@/server/groups';
import { lessonRefs } from '@/server/learn';
import { skillList } from '@/server/lists';
export default async function Page({ params }: { params: Promise<{ id: string }> }) { const u = await getUser(); if (!u) notFound(); const g = await myGroup(u.id, (await params).id).catch(() => notFound());
  const [ms, inv, as] = await Promise.all([db.groupMember.findMany({ where: { groupId: g.id, removedAt: null }, include: { student: { select: { id: true, name: true } } } }), db.groupInvite.findFirst({ where: { groupId: g.id, revokedAt: null, expiresAt: { gt: new Date() } } }), db.assignment.findMany({ where: { groupId: g.id }, orderBy: { createdAt: 'desc' }, include: { _count: { select: { tests: { where: { status: 'DONE' } } } } } })]);
  return <div className="narrow"><p><a href="/guruhlar">Guruhlarim</a></p><h1>{g.name}</h1><h2>Taklif</h2>{inv ? <><p className="rule">Kod: <b className="en" data-testid="code">{inv.code}</b>. Muddat: {inv.expiresAt.toISOString().slice(0, 10)}. Havola: /qoshilish?kod={inv.code}</p><Act path="group/revoke" body={{ id: g.id }} cls="btn small ghost">Kodni bekor qilish</Act></> : <Form path="group/invite" label="Kod yaratish" body={{ id: g.id }} fields={[{ name: 'days', label: 'Necha kun ishlasin', type: 'number', value: '7' }]} />}
    <h2>O‘quvchilar ({ms.length})</h2>{ms.length ? <table><tbody>{ms.map((m) => <tr key={m.studentId}><td>{m.student.name ?? 'Ismsiz'}</td><td className="num"><Act path="group/remove" body={{ id: g.id, studentId: m.studentId }} cls="link" confirm="Ha, chiqarilsin">Chiqarish</Act></td></tr>)}</tbody></table> : <p>Hali hech kim qo‘shilmagan. Kodni o‘quvchilarga yuboring.</p>}
    <h2>Topshiriqlar</h2>{as.map((a) => <article className="card" key={a.id}><a href={`/guruhlar/${g.id}/${a.id}`}>{a.title}</a><p className="meta" style={{ margin: 0 }}><span>Muddat: {a.dueAt.toISOString().slice(0, 10)}</span>{a.kind !== 'LESSON' && <span>{a._count.tests} ta topshirilgan urinish</span>}</p></article>)}<AssignForm groupId={g.id} members={ms.map((m) => ({ id: m.studentId, name: m.student.name ?? 'Ismsiz' }))} skills={await skillList()} topics={[...new Set(CARDS.map((c) => c.topic))]} lessons={(await lessonRefs()).map((l) => [l.id, l.title])} /></div>; }
