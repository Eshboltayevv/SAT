import { CURRICULUM, lessonOf } from '../../../../content/curriculum';
import { Icon } from '@/components/icons';
import { db } from '@/lib/db';
import { DAY } from '@/lib/domain';
import { compressWeeks } from '@/lib/plan';
import { getUser } from '@/server/auth';
import { capsOf } from '@/server/access';
import { isMastered, lessonRefs } from '@/server/learn';
export const metadata = { title: 'Kurs' };
export default async function Page() {
  const u = await getUser(); const lessons = await lessonRefs(); const caps = u ? await capsOf(u.id) : new Set<string>(), tr = u?.track ?? 'COMPLETE', shown = lessons.filter((l) => tr === 'COMPLETE' || (tr === 'MATH') === (l.section === 'MATH'));
  const prog = u ? await db.lessonProgress.findMany({ where: { userId: u.id } }) : [], mast = u ? await db.mastery.findMany({ where: { userId: u.id } }) : [];
  const weeks = Array.from({ length: 20 }, (_, i) => i + 1);
  const avail = u?.examDate ? Math.floor((u.examDate.getTime() - Date.now()) / DAY / 7) : 20;
  const groups = compressWeeks(weeks, avail);
  const cell = (w: number, s: 'MATH' | 'RW') => { const c = CURRICULUM.find((x) => x[0] === w && x[1] === s)!; const id = lessonOf(w, s, lessons); return <div key={w + s}>{id ? <a href={`/dars/${id}`}>{c[3]}</a> : c[3]}{!id && <small>tayyorlanmoqda</small>}</div>; };
  return <><h1>Darslar</h1><p className="lead">Har dars: qisqa tushuntirish, yechilgan misollar va 10 ta savol.</p>
    {(['MATH', 'RW'] as const).filter((sec) => shown.some((l) => l.section === sec)).map((sec) => <section key={sec}><h2>{sec === 'MATH' ? 'Matematika' : 'Ingliz tili'}</h2><ol className="list">{shown.filter((l) => l.section === sec).sort((a, b) => a.position - b.position).map((l) => { const p = prog.find((x) => x.lessonId === l.id), m = mast.find((x) => x.skillCode === l.skill), open = l.isFree || caps.has(sec === 'MATH' ? 'math' : 'english'); return <li key={l.id} className={p?.finishedAt ? 'done' : ''}><i>{p?.finishedAt ? <Icon n="tayyor" /> : open ? <Icon n="dars" /> : <Icon n="qulf" />}</i><div><b>{l.title}</b><span>{p?.finishedAt ? `Tugatilgan, natija ${Math.round((p.score ?? 0) * 100)}%` : p ? 'Boshlangan' : l.isFree ? 'Bepul dars' : open ? 'Ochiq' : 'Pullik dars'}{m && isMastered(m.lastSets) ? '. Mavzu o‘zlashtirildi' : ''}</span></div><a className={`btn small ${open && !p?.finishedAt ? '' : 'ghost'}`} href={`/dars/${l.id}`} aria-label={`${l.title}: ochish`}>{p?.finishedAt ? 'Takrorlash' : p ? 'Davom etish' : open ? 'Boshlash' : 'Ko‘rish'}</a></li>; })}</ol></section>)}
    <details className="fold"><summary>20 haftalik to‘liq jadval</summary>{u?.examDate && groups.length < 20 && <p className="notice">Imtihongacha {Math.max(0, avail)} hafta bor. Mavzular {groups.length} haftaga birlashtirildi. Kunlik vaqt yetmasa, tayanch va zaif mavzularni birinchi o‘ring.</p>}
    <div className="wk"><b>Boshlang‘ich</b>{tr !== 'ENGLISH' && cell(0, 'MATH')}{tr !== 'MATH' && cell(0, 'RW')}</div>
    {groups.map((g, i) => <div className="wk" key={i}><b>{i + 1}-hafta</b>{tr !== 'ENGLISH' && <div>{g.map((w) => cell(w, 'MATH'))}</div>}{tr !== 'MATH' && <div>{g.map((w) => cell(w, 'RW'))}</div>}</div>)}
    <p className="small-note" style={{ marginTop: 16 }}>Boshlang‘ich bosqich zaruratga qarab uzayadi. O‘tish mezoni: ikki alohida yangi mashq to‘plamida kamida 80%.</p></details></>;
}
