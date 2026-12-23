# Tadqiqot: rasmiy manbalar, raqobatchilar, kitoblar

Sahifalar 2026-12-22 va 23-kunlari ochildi. O‘qish vositasi sahifaning 22-dekabrdagi saqlangan nusxasini bergan holatlar bor. **Ishga tushirish oldidan qayta tekshiring.**

Belgilar: **[F]** manbadagi fakt, **[T]** bizning taklif, **[G]** pilotda tekshiriladigan gipoteza.

## Rasmiy manbalar

| Manba | Tasdiqlangan [F] | Mahsulotga ta’siri [T] |
|---|---|---|
| [SAT tuzilmasi](https://satsuite.collegeboard.org/sat/whats-on-the-test/structure) | RW: 54 savol, 2 × 32 daqiqa. Math: 44 savol, 2 × 35 daqiqa. Tanaffus 10 daqiqa. Jami 98 savol, 134 daqiqa. Ikkinchi modul birinchisidagi natijaga bog‘liq | `FULL_CONFIG` versiyalangan, urinish ichida nusxasi saqlanadi. Sahifada modul ichidagi savollar soni (27/22) va marshrut chegarasi yo‘q |
| [Math umumiy ko‘rinishi](https://satsuite.collegeboard.org/sat/whats-on-the-test/math/overview) | Bo‘limdagi taxminiy ulush: Algebra 13–15, Advanced Math 13–15, Problem-Solving 5–7, Geometry 5–7. Ikki tur: variantli va son yoziladigan | To‘liq forma yozilganda domenlar shu oraliqqa mos bo‘lsin. (Sahifa xulosasi buni “modul uchun” deb berdi, lekin yig‘indi 44 ga mos, ya’ni butun bo‘lim) |
| [Reading and Writing](https://satsuite.collegeboard.org/sat/whats-on-the-test/reading-writing) | 4 domen. Matn 25–150 so‘z. O‘xshash savollar guruhlangan, osondan qiyinga | Domenlar shu nom bilan. Domen bo‘yicha aniq sonlar bu sahifada yo‘q: rasmiy spetsifikatsiya PDF idan olinishi kerak |
| [Bluebook imtihon ko‘rsatmasi (PDF)](https://satsuite.collegeboard.org/media/pdf/english-sat-test-directions-bb.pdf) | Son javob: musbat 5 belgi, manfiy 6 belgi (minus bilan). Bir nechta javob bo‘lsa bittasi yoziladi | `src/lib/spr.ts`. Uzun o‘nli kasrni kesish yoki yaxlitlash qoidasi uchinchi tomon sahifalaridan olindi: rasmiy matn bilan solishtirilsin |
| [Bluebook sinovlari](https://satsuite.collegeboard.org/practice/practice-tests/bluebook) | To‘liq vaqtli sinovlar va qisqa Test Preview bor, natija My Practice da | Tashqi havola, iframe yo‘q |
| [Paper tests](https://satsuite.collegeboard.org/practice/practice-tests/paper) | Bepul, PDF, yechimlari bor, adaptiv emas. **Faqat qog‘ozda topshirishga ruxsati bor o‘quvchilarga tavsiya etilgan** | “Adaptiv emas” deb belgilandi. Asosiy sinov sifatida tavsiya qilmaymiz |
| [Student Question Bank](https://satsuite.collegeboard.org/practice/student-question-bank) | Bo‘lim, domen, ko‘nikma va qiyinlik filtri. College Board hisobi kerak | O‘z mashqimizda ham shu filtrlar |
| [Khan Academy](https://satsuite.collegeboard.org/practice/khan-academy) | Bepul, uch daraja: Foundations, Medium, Advanced | Darsi hali yo‘q ko‘nikmalar uchun havola |
| [Ruxsat qoidalari](https://privacy.collegeboard.org/copyright-trademark/request-instructions) | SAT materiallari tijoriy litsenziyalanmaydi, test-prep kursida nusxalash taqiqlangan. Savdo belgisi uchun yozma ruxsat kerak. Havola berish mumkin | Rasmiy savol, tarjima, skan yo‘q. Reyestrda `download_allowed=false` |
| [Desmos API](https://www.desmos.com/api) | O‘z API kaliti kerak, shartlari alohida sahifada | Shartlar o‘qilmagan. O‘z kalkulyatorimiz ishlatildi |

## Mahalliy va xalqaro xizmatlar

Hech bir xizmatda ro‘yxatdan o‘tilmadi. Shuning uchun **amalda sinalgan imkoniyat yo‘q**: jadval faqat ochiq sahifadagi da’volarni ko‘rsatadi.

| | [SATTEST.UZ](https://www.sattest.uz/) | [Schooling](https://schooling.uz/sat) | [MockPro](https://mockpro.uz/sat/) | [OnePrep](https://www.oneprep.com/help-center/what-is-oneprep) | [UWorld](https://collegeprep.uworld.com/sat) |
|---|---|---|---|---|---|
| Bepul kirish | Diagnostika ko‘rinishi | Darajani aniqlash testi | Test topshirish | Bepul hisob | noma’lum |
| Izoh tili | UZ, RU, EN interfeys; izoh tili noma’lum | O‘zbekcha sahifa, 10 til tanlovi; izoh tili noma’lum | O‘zbek va rus; EN–UZ atamalar lug‘ati | noma’lum | noma’lum |
| PDF | noma’lum | noma’lum | noma’lum | noma’lum | Bosma va elektron qo‘llanma |
| Adaptivlik | Metama’lumotda aytilgan, tafsilot yo‘q | Ikkinchi modul natijaga bog‘liq, deyilgan | noma’lum | Ha, deyilgan | noma’lum |
| Tahlil | Ball hisoboti, zaif joylar, 30 kunlik reja | Foiz va zaif mavzular | Bo‘limlar kesimi, yechimlar | Xatolar jurnali | Domen, mavzu va vaqt |
| Narx birligi | Oylik; summa ko‘rinmadi | noma’lum | Natija va tahlil 18 990 so‘m, bir martalik; obuna narxi ko‘rinmadi | Lite va Pro; summa ko‘rinmadi | $99/30 kundan (savol banki) |
| Mobil | Mobil veb | “Telefonda qulay” deyilgan | Telefon va kompyuter | noma’lum | Ilova bor |
| Ko‘ringan zaif tomon | Narx ochiq sahifada topilmadi | Pullik qism narxi yo‘q | Adaptivlik haqida gap yo‘q | O‘zbekcha haqida ma’lumot yo‘q | O‘zbekcha haqida ma’lumot yo‘q |

Topshiriqdagi MockPro narxi (18 990 so‘m) tasdiqlandi. Raqobatchilarning ball va natija haqidagi da’volari tekshirilmadi, reklamamizda takrorlanmaydi.

## Bundan chiqadigan qarorlar

- [T] Farqimiz diagnostika yoki AI bo‘lishi mumkin emas: ular boshqalarda ham bor. Farq — bir xil masalani ikki tilda berib, **til to‘sig‘ini hisob xatosidan ajratish**, har noto‘g‘ri variantga o‘zbekcha sabab va narxning ochiq turishi.
- [G] O‘quvchining asosiy to‘sig‘i ko‘pincha inglizcha shart. 15 suhbat va 30 kishilik pilotda tekshiriladi.
- [G] 99 000 so‘mlik oylik obuna bir martalik 18 990 so‘mlik tahlildan qimmat ko‘rinishi mumkin. Pilotda ikkala taklif sinaladi.
- [G] 65% marshrut chegarasi. Rasmiy algoritm emas, `routeThreshold` da o‘zgaradi.

## Kitoblar

| Resurs | Tasdiqlangan [F] |
|---|---|
| [1600.io Orange Book](https://www.1600.io/p/1600-io-sat-math-orange-book) | 2-nashr, Digital SAT. Onlayn to‘plam $4.99/hafta. Bosma nashr Amazon da, narxi ko‘rsatilmagan |
| [The Critical Reader](https://thecriticalreader.com/books-4/) | Grammar 6-nashr $25.95, Reading 6-nashr $25.95, Test Book $23.95 |
| [OpenStax Prealgebra 2e](https://openstax.org/details/books/prealgebra-2e) | Sahifa ochildi, lekin litsenziya va PDF matni o‘qilmadi. Litsenziya qo‘lda tekshirilsin |
| [British Council Reading](https://learnenglish.britishcouncil.org/free-resources/reading) | A1–C1 (topshiriqda A1–B2 edi). “Free resources” bo‘limida |

## 2-bosqich qo‘shimchasi (2026-12-23)

- [F] [Desmos API shartlari](https://www.desmos.com/api-terms) sahifasi ochildi, lekin matni yuklanmadi. Tijoriy joylashtirish huquqi **tasdiqlanmagan**. [T] O‘z kalkulyatorimiz ishlaydi, “Desmos” deb atalmaydi. Kitob nomi ham “Grafik kalkulyator masterklassi” ga o‘zgartirildi.
- [F] [Telegram botlari](https://core.telegram.org/bots/features): `/start` parametri 64 belgigacha, `A-Z a-z 0-9 _ -`. [T] 8 xonali bir martalik kod shu chegaraga sig‘adi.
- Webhook maxfiy sarlavhasi hujjatdan qayta o‘qilmagan, haqiqiy bot bilan sinalmagan.

## Ochilmagan yoki tekshirilmagan

OpenStax matematika ro‘yxati, Elementary Algebra 2e, Desmos API shartlari, British Council foydalanish shartlari, Click va Payme hujjatlari, LexUZ. Click adapteri umumiy ma’lum formula bo‘yicha yozilgan, sandbox kabinetida sinalmagan. “Zina Prep” nomi va domen bandligi tekshirilmagan.
