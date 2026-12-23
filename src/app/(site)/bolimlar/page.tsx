import { on } from '@/server/access';
import { getUser } from '@/server/auth';
export const metadata = { title: 'Barcha bo‘limlar' };
type R = [href: string, title: string, what: string, feature?: Parameters<typeof on>[0]];
const G: [string, R[]][] = [
  ['O‘rganish', [['/kurs', 'Darslar', 'Mavzuni o‘zbekcha tushuntirish, misol va mashq bilan o‘rganasiz'], ['/lugat', 'Lug‘at', 'Imtihonda uchraydigan inglizcha iboralar kartochkalari', 'vocab'], ['/kutubxona', 'Kitoblar', 'Qo‘llanmalarni saytda o‘qiysiz yoki PDF qilib olasiz'], ['/akademiya', 'Grafik kalkulyator', 'Grafik yordamida masala yechish, 10 ta qisqa mashq', 'graph']]],
  ['O‘zingizni tekshirish', [['/diagnostika', 'Boshlang‘ich test', '20 savol: qaysi mavzudan boshlash kerakligini ko‘rsatadi'], ['/test', 'Mashq', 'Tanlangan mavzudan istalgancha savol', 'tests'], ['/sinov', 'Imtihon', 'Vaqtli sinov, haqiqiy imtihondagidek ikki bosqichli'], ['/xatolar', 'Xatolarim', 'Noto‘g‘ri javoblaringiz yechimi va qayta mashq'], ['/musobaqa', 'Musobaqa', 'Haftalik olimpiada va do‘st bilan bellashuv', 'contest']]],
  ['Natijalar', [['/statistika', 'Statistika', 'Qaysi mavzu yaxshi, qaysi biri zaif ekanini ko‘rasiz'], ['/topshiriqlar', 'Ustoz topshiriqlari', 'O‘qituvchingiz bergan vazifalar', 'groups']]],
  ['Yordamchi vositalar', [['/skaner', 'Rasmdan o‘qish', 'Masalani suratga olasiz, matn va iboralarini tushuntiramiz', 'scan'], ['/pdf', 'PDF yaratish', 'Lug‘at yoki kitobdan chop etiladigan varaq', 'pdf'], ['/telegram', 'Telegram eslatma', 'Kunlik eslatma olish (hozircha sinov rejimida)', 'telegram']]],
  ['O‘qituvchilar uchun', [['/guruhlar', 'Guruhlarim', 'O‘quvchi qo‘shish, topshiriq berish, natijani ko‘rish', 'groups'], ['/pdf?tur=tarqatma', 'Tarqatma yaratish', 'A, B, C, D variantli test, kaliti va yechimi bilan', 'pdf'], ['/markaz', 'O‘quv markazi', 'Bir necha o‘qituvchi va guruhni birga boshqarish', 'org']]],
  ['Hisob', [['/profil', 'Profil', 'Ism, imtihon sanasi, ota-onaga ko‘rsatish'], ['/boshlash', 'Rejani sozlash', 'Fan, maqsad va kunlik vaqtni o‘zgartirish'], ['/tarif', 'Narxlar', 'Bepul va pullik imkoniyatlar'], ['/yordam', 'Yordam', 'Ko‘p beriladigan savollar']]],
];
export default async function Page() {
  const u = await getUser(), teach = !!u && (u.usage === 'TEACH' || u.usage === 'BOTH' || u.role === 'TEACHER'), gs = teach ? [G[4], ...G.filter((_, i) => i !== 4)] : G;
  return <><h1>Barcha bo‘limlar</h1><div className="map">{gs.map(([t, rs]) => <section key={t}><h2>{t}</h2><ul>{rs.filter((r) => !r[3] || on(r[3])).map(([h, n, w]) => <li key={h}><a href={h}><b>{n}</b><span>{w}</span></a></li>)}</ul></section>)}</div></>;
}
