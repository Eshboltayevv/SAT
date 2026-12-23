import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { Form, TeacherImport } from '@/components/tools';
import { db } from '@/lib/db';
import { getUser } from '@/server/auth';
import { orgOf } from '@/server/groups';
export const metadata = { title: 'Guruhlarim' };
export default async function Page() { const u = await getUser(); if (!u || u.isGuest) return <div className="narrow"><h1>Guruhlarim</h1><p className="lead">Guruh ochish uchun hisob kerak. Bitta guruh va 5 o‘quvchi bepul.</p><div className="row"><a className="btn" href="/kirish?tab=yangi&next=/guruhlar">Hisob ochish</a><a className="btn ghost" href="/ustozlar">Tarqatma yaratib ko‘rish</a></div></div>;
  const gs = await db.group.findMany({ where: { ownerId: u.id, archivedAt: null }, include: { _count: { select: { members: { where: { removedAt: null } }, assignments: true } } }, orderBy: { createdAt: 'desc' } }), org = await orgOf(u.id), own = await db.question.count({ where: { ownerId: u.id } }), sample = await readFile(path.join(process.cwd(), 'content/import-namuna.csv'), 'utf8').catch(() => '');
  return <div className="narrow"><h1>Guruhlarim</h1><p className="lead">Bu bo‘lim guruh natijalarini ko‘rsatadi. O‘z tayyorgarligingiz <a href="/statistika">Statistika</a>da alohida turadi.</p>{gs.map((g) => <article className="card" key={g.id}><h3 style={{ marginTop: 0 }}><a href={`/guruhlar/${g.id}`}>{g.name}</a></h3><p className="meta" style={{ margin: 0 }}><span>{g._count.members} o‘quvchi</span><span>{g._count.assignments} topshiriq</span>{g.orgId && <span>{org?.org.name}</span>}</p></article>)}
    <h2>Yangi guruh</h2><Form path="group/new" label="Guruh ochish" then="/guruhlar/{id}" fields={[{ name: 'name', label: 'Guruh nomi', required: true }, ...(org ? [{ name: 'inOrg', label: `${org.org.name} guruhi`, type: 'checkbox', value: 'on' }] : [])]} /><h2>Savollar banki</h2><p>Shaxsiy bankingizda {own} savol bor. <a href="/pdf?tur=tarqatma">Tarqatma yaratish</a></p><details className="fold"><summary>O‘z savollarimni fayldan yuklash</summary><TeacherImport sample={sample} /></details>{org?.role === 'MANAGER' && <p><a href="/markaz">Markaz boshqaruvi</a></p>}</div>; }
