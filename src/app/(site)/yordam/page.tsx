export const metadata = { title: 'Yordam' };
const QA: [string, string][] = [
  ['Inglizchani bilmasam boshlay olamanmi?', "Ha. Tushuntirishlar o‘zbekcha, savollar inglizcha. Tayanch bosqichda qisqa gaplardan boshlaysiz. SAT darajasiga chiqish til bilimingizga qarab bir necha oy yoki undan ko‘p vaqt oladi."],
  ['Diagnostika balli SAT bali deganimi?', "Yo‘q. 20 savol faqat qayerdan boshlashni ko‘rsatadi."],
  ["Internet uzilsa nima bo‘ladi?", "Sinov javoblari qurilmangizda navbatda turadi va aloqa tiklanganda yuboriladi. Vaqt to‘xtamaydi. Modul muddati tugagandan keyin kelgan javob hisobga kirmaydi."],
  ["Son javobni qanday yozaman?", "Butun son, kasr (3/4) yoki nuqtali o‘nli kasr (0.75). Musbat javob 5, manfiy javob 6 belgidan oshmasin. Aralash son o‘rniga noto‘g‘ri kasr yozing: 7/2."],
  ["1600 ball kafolatlaysizmi?", "Yo‘q. Hech bir kurs ballni kafolatlay olmaydi."],
  ["Ma’lumotlarimni kim ko‘radi?", "Siz, sizga biriktirilgan o‘qituvchi va siz ruxsat bergan ota-ona. Profil bo‘limida ruxsatni bekor qilish va hisobni o‘chirish mumkin."],
];
export default function Page() { return <div className="narrow"><h1>Yordam</h1>{QA.map(([q, a]) => <section key={q}><h3>{q}</h3><p>{a}</p></section>)}<p className="small-note">Qo‘llab-quvvatlash manzili ishga tushirishdan oldin qo‘shiladi.</p></div>; }
