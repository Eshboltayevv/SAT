import { db } from '@/lib/db';
import { DAY } from '@/lib/domain';
import { weekPlan } from '@/lib/plan';
import { getUser } from '@/server/auth';
import { startOfDay } from '@/server/content';
import { can } from '@/server/access';
import { today as todayTasks } from '@/server/social';
import { lastDiag, lessonRefs } from '@/server/learn';
export const metadata = { title: 'Bugungi reja' };
const WD = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
export default async function Page() {
  const u = await getUser(); const d = u && await lastDiag(u.id);
  const t = u && (await todayTasks(u));
  const now_ = t && <><h1>Bugun</h1><p className="meta"><span>Bugunga {t.budget} daqiqa ajratgansiz</span>{u.goal && <span>Maqsad: {u.goal}{u.goal < 800 ? '+' : ''}</span>}{u.examDate && <span>Imtihongacha {Math.ceil((u.examDate.getTime() - Date.now()) / DAY)} kun</span>}<a href="/boshlash">Rejani sozlash</a></p>{!u.usage && <div className="notice"><p>Fan va kunlik vaqtni tanlang, reja shunga moslashadi.</p><a className="btn small" href="/boshlash">Tanlash</a></div>}<ol className="todo">{t.tasks.map((x, i) => <li key={x.kind + x.href} data-kind={x.kind} className={i ? '' : 'now'}><div>{!i && <p className="tag">Hozir shundan boshlang</p>}<b>{x.title}</b><span className="min">{x.why}. {x.minutes} daqiqa</span></div><a className={i ? 'btn small ghost' : 'btn'} href={x.href} aria-label={`Boshlash: ${x.title}`}>Boshlash</a></li>)}</ol>{t.later > 0 && <p className="small-note">Vaqtga sig‘magan {t.later} vazifa keyingi kunlarga qoldi.</p>}</>;
  if (u && !d) return <div className="narrow">{now_}</div>;
  if (!u || !d) return <div className="narrow"><h1>Reja hali yo‘q</h1><p className="lead">Reja diagnostika natijasidan tuziladi. 20 savol, vaqt cheklanmagan.</p><a className="btn" href="/diagnostika">Diagnostikani boshlash</a></div>;
  const paid = await can(u.id, 'math', 'english');
  const lessons = await lessonRefs();
  const plan = weekPlan(d.result, lessons, (u.dailyMinutes < 30 ? 30 : u.dailyMinutes) as 30 | 60 | 90, paid);
  const done = new Set((await db.lessonProgress.findMany({ where: { userId: u.id, finishedAt: { not: null } } })).map((p) => p.lessonId));
  const due = await db.reviewDue.count({ where: { userId: u.id, resolvedAt: null, dueAt: { lte: new Date() } } });
  const start = startOfDay(d.at).getTime(), today = Math.floor((startOfDay().getTime() - start) / DAY);
  return <div className="narrow">{now_}<h2>{today > 6 ? '7 kunlik reja tugadi' : '7 kunlik reja'}</h2>
    {due > 0 && <div className="notice"><p><b>{due} ta xato</b> bugun takrorlashni kutmoqda.</p><a className="btn small" href="/xatolar">Takrorlash</a></div>}
    {today > 6 && <div className="notice"><p>Diagnostikani qayta topshirsangiz, yangi 7 kunlik reja tuziladi.</p><a className="btn small" href="/diagnostika">Diagnostika</a></div>}
    {plan.map((p) => { const dt = new Date(start + p.offset * DAY + 5 * 3600e3); return <section key={p.offset} className={`day ${p.offset === today ? 'today' : ''}`}><div><b>{p.offset === today ? 'Bugun' : WD[dt.getUTCDay()]}</b><div className="min">{dt.getUTCDate()}.{String(dt.getUTCMonth() + 1).padStart(2, '0')}</div></div>
      {p.kind === 'rest' ? <p style={{ margin: 0 }}>Dam olish. Hech narsa rejalashtirilmagan.</p> : <ul>{p.tasks.map((t, i) => <li key={i}>{t.lessonId && done.has(t.lessonId) ? '✓ ' : ''}<a href={t.href}>{t.title}</a> <span className="min">{t.minutes} daqiqa</span></li>)}</ul>}</section>; })}
    {!paid && <p className="small-note" style={{ marginTop: 18 }}>Bepul rejada ikki ochiq dars bor. <a href="/tarif">Fan tarifida</a> qolgan tayyor darslar va qo‘llanmalar qo‘shiladi.</p>}</div>;
}
