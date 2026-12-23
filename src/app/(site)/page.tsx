import { db } from '@/lib/db';
import { getUser } from '@/server/auth';
import { publicQuestion, visible } from '@/server/content';
import { Icon } from '@/components/icons';
import { Sample } from '@/components/sample';
export const dynamic = 'force-dynamic';
export default async function Home() {
  const [q, u] = await Promise.all([db.questionVersion.findFirst({ where: { questionId: 'PCT-G1', isCurrent: true, ...visible() }, include: { choices: true } }), getUser()]);
  return <>
    <section className="hero"><div>
      <h1>SATga tayyorgarlikni qayerdan boshlashni bilib oling</h1>
      <p className="lead">20 ta savolga javob bering. Qaysi mavzuni bilishingiz, qaysi birini o‘rganish kerakligini ko‘rsatamiz va 7 kunlik reja tuzamiz.</p>
      <div className="row big"><a className="btn" href="/diagnostika">Bepul diagnostikani boshlash</a>{u && <a className="btn ghost" href="/bugun">Rejamga o‘tish</a>}</div>
      <ul className="ticks"><li><Icon n="tayyor" />Ro‘yxatdan o‘tish shart emas</li><li><Icon n="tayyor" />Taxminan 25 daqiqa, vaqt cheklanmagan</li><li><Icon n="tayyor" />Savollar inglizcha, tushuntirish o‘zbekcha</li></ul>
    </div>{q ? <div><p className="try">Bitta savolni hozir yechib ko‘ring</p><Sample q={publicQuestion(q)} /></div> : <div className="card">Namuna dars ekspert tekshiruvidan keyin ochiladi.</div>}</section>
    <section className="band"><h2>Uch qadamda tayyorlanasiz</h2>
      <ol className="three"><li><b>Test topshirasiz</b><span>Qaysi mavzu zaifligi aniqlanadi. Inglizcha shartni tushunmay adashsangiz, buni ham ko‘rsatamiz.</span></li><li><b>Har kuni rejani bajarasiz</b><span>Sayt bugun nima qilishni aytadi: dars, yangi iboralar yoki mashq. Kuniga 15 daqiqadan boshlasa bo‘ladi.</span></li><li><b>Xatolarni takrorlaysiz</b><span>Xato qilgan mavzuingizdan 1, 3, 7 va 14 kundan keyin o‘xshash yangi savol beramiz.</span></li></ol></section>
    <section><h2>Kim uchun</h2><ul className="who">
      <li><div><b>Noldan boshlayapman</b><span>Boshlang‘ich testdan o‘ting, birinchi darsni o‘zimiz tanlab beramiz.</span></div><a className="btn small ghost" href="/diagnostika">Testni boshlash</a></li>
      <li><div><b>Menga faqat matematika kerak</b><span>Matematika darslari va sinovi ingliz tili kursidan alohida ochiladi. Avval 50 ta kerakli iborani ko‘ring.</span></div><a className="btn small ghost" href="/50-ibora">50 muhim ibora</a></li>
      <li><div><b>Qanday o‘rgatishingizni ko‘rmoqchiman</b><span>Foizlar haqidagi to‘liq dars bepul ochiq.</span></div><a className="btn small ghost" href="/dars/foiz-asl-narx">Namuna darsni ochish</a></li>
      <li><div><b>Men o‘qituvchiman</b><span>Bir necha variantli test varaqasini kaliti va yechimi bilan tayyorlang.</span></div><a className="btn small ghost" href="/ustozlar">Tarqatma yaratish</a></li></ul>
      <p className="small-note">Hozir 6 ta dars, 62 ta lug‘at kartochkasi va qisqa sinovlar tayyor. Qolgan mavzular <a href="/kurs">darslar sahifasida</a> “tayyorlanmoqda” deb belgilangan.</p></section>
  </>;
}
