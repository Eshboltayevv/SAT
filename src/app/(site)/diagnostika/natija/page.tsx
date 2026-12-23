import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { getUser } from '@/server/auth';
import { lastDiag } from '@/server/learn';
import { SECTION_NAME, skillName, type Section } from '@/lib/domain';
import { ExtraButton } from '@/components/forms';
export const metadata = { title: 'Diagnostika natijasi' };
const LEVEL = { tayanch: 'Boshlang‘ich mavzulardan boshlang', asosiy: 'Asosiy kursdan boshlang', mustahkamlash: "Vaqt va murakkab savollarga o‘ting" };
const LANG = {
  til: "Bir xil masalani o‘zbekcha yechdingiz, inglizcha varianti esa xato chiqdi. To‘siq hisobda emas, inglizcha shartda bo‘lishi mumkin. Lug‘atdan boshlash foydali.",
  tushuncha: "Foizli masala ikki tilda ham xato chiqdi. Avval tushunchani mustahkamlash kerak ko‘rinadi.",
  yoq: "Bir xil masalani ikki tilda ham to‘g‘ri yechdingiz. Inglizcha shart to‘siq bo‘layotgani ko‘rinmadi.",
  noaniq: "Inglizcha variant to‘g‘ri, o‘zbekchasi xato chiqdi. Bu e’tiborsizlik bo‘lishi mumkin, xulosa uchun dalil kam.",
};
export default async function Page() {
  const u = await getUser(); const d = u && await lastDiag(u.id);
  if (!d) redirect('/diagnostika');
  const r = d.result, first = r.firstLessonId ? await db.lesson.findUnique({ where: { id: r.firstLessonId } }) : null;
  return <div className="narrow"><h1>{first ? `"${first.title}" darsidan boshlang` : 'Natijangiz'}</h1>
    {first && <><p className="lead">{(first.content as { goal: string }).goal}</p><div className="row"><a className="btn" href={`/dars/${first.id}`}>Birinchi darsni boshlash</a><a className="btn ghost" href="/bugun">7 kunlik rejani ko‘rish</a></div></>}
    <h2>{r.sections.RW.total ? 'Natijangiz' : 'Math'}</h2>
    <div className="grid2">{(['MATH', 'RW'] as Section[]).filter((s) => r.sections[s].total > 0).map((s) => <div className="card" key={s}><p className="tag">{SECTION_NAME[s]}</p><p className="score">{r.sections[s].correct}<small style={{ fontSize: '1.1rem', color: 'var(--mute)' }}> / {r.sections[s].total}</small></p><p style={{ margin: '10px 0 0' }}>{LEVEL[r.sections[s].level]}</p></div>)}</div>
    <h2>{r.gaps.length ? "Ustuvor bo‘shliqlar" : "Aniq bo‘shliq topilmadi"}</h2>
    {r.gaps.length ? <ol>{r.gaps.map((g) => <li key={g}>{skillName(g)}</li>)}</ol> : <p>Bu savollar sizga oson keldi. Qisqa sinovda vaqt bilan ishlab ko‘ring.</p>}
    {r.strongest && <p>Eng kuchli ko‘nikma: <b>{skillName(r.strongest)}</b>.</p>}
    <h3>Inglizcha shartni tushunish</h3><p>{LANG[r.languageSignal]}</p>
    {r.offerExtra && <div className="notice"><p>Ba’zi javoblar taxmin yoki bir-biriga zid. Yana 5 savol xulosani aniqlashtiradi.</p><ExtraButton /></div>}
    <p className="small-note">Bu dastlabki signal: har ko‘nikmaga bir-ikki savol to‘g‘ri keladi. SAT yoki CEFR bali emas. {r.unknown ? `"Bilmayman" yoki bo‘sh javoblar: ${r.unknown}.` : ''} Xato javoblaringiz yechimi <a href="/xatolar">xatolar daftari</a>da.</p></div>;
}
