# Holat: 2026-12-23, 2-bosqichdan keyin

## Haqiqiy hajm va maqsad

| | Hozir | Maqsad |
|---|---:|---:|
| Dars | 6 (Math 4, RW 2) | 20 hafta + tayanch |
| Lug‘at kartasi | 62 | 1000+ |
| Math ochiq mashqlari | 49, to‘rt domen | 1000 |
| RW ochiq mashqlari | 24 | — |
| Diagnostika banki | 31 | — |
| Yopiq sinov savollari | 20 | 66 (Math), 147 (Complete), 441 (uch forma) |
| Kitob | 8 nashr, 68 bet | 7 nashr, 970 bet |
| Rasmiy ko‘nikma qamrovi | 23 tadan 6 tasida dars | 23 |
| Ekspert tasdiqlagan kontent | **0** | Hammasi |

Ro‘yxat: `docs/kontent-reyestri.csv`, bo‘shliqlar: `docs/coverage.csv`.

## Saqlandi

A bosqichdagi yo‘l, hisoblar, obunalar, natijalar, eski manzillar (`/qollanma/...` yangi kitobga yo‘naltiriladi), Complete sinovining 98 savolli yo‘li. 88 eski test o‘zgarishsiz o‘tadi.

## Ishlaydi

`docs/phase-02.md` dagi jadval: qaysi talab qayerda va qaysi test bilan tekshirilgan.

## Faqat demo

- Barcha kontent: AI yordamida yozilgan qoralama. Math kalitlari kod bilan qayta hisoblangan, bu ekspert o‘rnini bosmaydi.
- Math Only va Complete: 7 va 14 savollik qisqa forma. To‘liq hajm faqat sintetik savollarda sinalgan.
- To‘lov: lokal kassa. Telegram: simulyator. Demo guruhlar: sun’iy ismlar.
- “1000 Questions”: hozir 46 savol.

## Ekspert yoki tashqi ulanish kerak

- Math va RW mutaxassisi, tilshunos.
- AI kaliti: adapter yozilgan, haqiqiy kalit bilan **sinalmagan**. Kalitsiz tayyor izohlar ishlaydi.
- Telegram tokeni va HTTPS manzil: haqiqiy bot bilan sinalmagan.
- Click yoki Payme kabineti, huquqshunos, buxgalter, Desmos shartlari.

## Ma’lum cheklovlar

- Windows da shu sessiyada ishga tushirilmagan. PDF Edge orqali chiqishi kerak, tekshirib ko‘ring.
- Lokal OCR bosma matnda ishlaydi. Qo‘lyozma, kasr va darajalarni ishonchli o‘qimaydi: shuning uchun tasdiqlash majburiy.
- Grafik kalkulyatorda regressiya hisoblanmaydi, tayyor chiziq ko‘rsatiladi.
- Kesish matn uchun surgichlar bilan, sichqoncha bilan chizib emas.
- Rate limit va PDF navbati bitta server uchun. Server o‘chsa, tugamagan PDF “qayta urinish” so‘raydi.
- Do‘st testi va musobaqada taxallus o‘zgartirish tarixi saqlanmaydi.
- `npm audit`: Prisma CLI (effect, mysql2) va exceljs (unzipper) ogohlantirishlari. Sayt MySQL ishlatmaydi va zip ochmaydi.
- Parolni tiklash va email tasdiqlash hali yo‘q.

## Keyingi ish

1. `npm install && npm run dev`, Windows da `/pdf` ni sinash.
2. 73 ochiq mashq, 62 karta va 6 darsni mutaxassis bilan tekshirish (`/admin`; kartalar uchun tekshiruv navbati hali yo‘q, ular `content/cards.ts` da ko‘riladi).
3. Math Only uchun 66 original savol, keyin Mock Exam Pro ni sotish mumkin.
4. Bo‘sh domen darslari: `docs/coverage.csv`.

## 2026-12-23: Windows’da ishga tushirish

Foydalanuvchi kompyuterida `npm install` o‘tdi, `npm run dev` da lokal baza ishga tushmadi. Ehtimoliy sabab: Administrator hisobi (`postgres.exe` u yerda to‘g‘ridan-to‘g‘ri ishlamaydi). `scripts/db.ts` Windows’da `pg_ctl` ishlatadi, band portni almashtiradi, yetishmagan bazani yaratadi va jurnalni ko‘rsatadi. Linux’da `DB_PGCTL=1` bilan sinaldi, 132/132 test o‘tdi. Windows’da tasdiq kutilmoqda.

## 2026-12-23: soddalashtirilgan ko‘rinish va GitHub

- Menyu 17 havoladan 5 ta asosiy ishga tushdi: Bugun, Darslar, Lug‘at, Mashq, Imtihon. Qolganlari izohi bilan `/bolimlar` da. Hech bir funksiya olib tashlanmadi.
- "Bugun" da birinchi vazifa katta tugma bilan ajratildi. Mashq bir bosishda boshlanadi, filtrlar yig‘ilgan bo‘limda.
- Kirish sahifasida demo hisob tugmalari (`DEMO_LOGIN=1`). Ochiq internetga chiqarganda yoqilmasin.
- `.devcontainer`: GitHub Codespaces’da ochish. `PUBLIC_HOST` proksi ortidagi manzilni CSRF tekshiruviga qo‘shadi.
- `docs/biznes` ochiq repozitoriyga qo‘yilmadi. Imtihon savollari va kalitlari esa kod bilan birga ochiq: haqiqiy sinovga yangi savollar yozilishi yoki repozitoriy yopilishi kerak.
- Testlar: 132 unit, 14 brauzer testi.
