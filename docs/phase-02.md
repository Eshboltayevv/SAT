# 2-bosqich: audit va qabul holati

Audit 2026-12-23. “Oldin” — A bosqichdagi holat, “Hozir” — shu bosqichdan keyin.

| Talab | Oldin | Qayta ishlatildi | Hozir | Qabul testi |
|---|---|---|---|---|
| Kirish, Math / English / Complete yo‘li | Yo‘q | `User`, sessiya | Ishlaydi: `/boshlash` | `P0 yo‘li` yangi va eski hisob |
| Bugungi reja, vaqtga sig‘dirish | Qisman, 7 kunlik | `weekPlan` saqlandi | Ishlaydi: `/bugun` | `reja vaqtga sig‘adi` |
| Math diagnostikasi, til signali | Qisman | `analyze`, `diagState` | Ishlaydi: 16 savol, 2 juft | `Math diagnostikasi` |
| Kutubxona, o‘qish joyi, izoh, belgi | Qisman, 3 PDF | `Blocks`, `phrases.ts` | Ishlaydi: 8 nashr | `kitob: belgi, izoh` |
| Lug‘at, takrorlash 1-3-7-14-30 | Yo‘q | `phrases.ts` manba | Ishlaydi: 62 karta, 10 rejim | `takrorlash`, `lug‘at va random test` |
| Random test, yetishmasa tanlov | Qisman, 5 savollik mashq | `QuestionVersion`, `ReviewDue` | Ishlaydi: `/test` | `yetmasa sezdirmay takrorlamaydi` |
| Shaxsiy PDF, tarqatma A–D | Yo‘q | `Blocks`, savol versiyalari | Ishlaydi: `/pdf` | `tarqatma`, 10 va 100 savol |
| Math Only | Yo‘q | `exam.ts` o‘zgarmadi | Dvigatel 44 savolda sinalgan, bank demo | `Math Only` |
| Grafik kalkulyator akademiyasi | Qisman, kalkulyator | `calc.ts` | Ishlaydi: 10 mashq | `kesishma (2, 5)` |
| AI o‘qituvchi | Qisman, 2 ishora | `hints`, yechimlar | Kalitsiz ishlaydi. Kalit bilan sinalmagan | `AI va skaner` |
| Skaner | Yo‘q | `calc.ts` | Lokal OCR ishlaydi | `kitob: … skaner` |
| Guruh, topshiriq, hisobot | Qisman, `TeacherLink` | Eski bog‘lanish saqlandi | Ishlaydi: `/guruhlar` | `ikki mustaqil guruh` |
| Ta’lim markazi | Yo‘q | `AuditLog` | Ishlaydi, administrator ochadi | `markaz: kvota` |
| Statistika, yutuq, musobaqa, sertifikat | Qisman | `Mastery` | Ishlaydi | `musobaqa, statistika, reja` |
| Telegram | Yo‘q | Test generatori | Simulyatorda ishlaydi | `Telegram` |
| Yangi tariflar | Qisman, 2 tarif | `PaymentOrder`, `Subscription` | Sandbox. Eski SOLO saqlangan | `huquq, tarif, eski mijoz` |

## Asosiy qarorlar

1. **Bitta savol bazasi.** Lug‘at, bob, mashq, topshiriq, musobaqa va PDF bitta generatordan savol oladi. Yopiq sinov banki unga tushmaydi.
2. **Muzlatish.** Test, topshiriq va PDF yaratilganda savol versiyasi va variant tartibi saqlanadi. Keyingi tahrir eski natijani o‘zgartirmaydi.
3. **Ikki takrorlash jadvali.** Lug‘at 1-3-7-14-30 (`VOCAB_DAYS`), Math va RW xatolari avvalgidek 1-3-7-14 (`REVIEW_DAYS`).
4. **Sinov paytida** lug‘at, AI, skaner, ishora va eksport API lari 423 qaytaradi.
5. **PDF** alohida xizmatsiz: Edge yoki Chrome sayt sahifasini chop etadi.

## Topshiriqdan ongli farqlar

- “Desmos Masterclass” → “Grafik kalkulyator masterklassi”: savdo belgisi huquqi tasdiqlanmagan.
- “Shu bobdan test” kitobdagi savolni emas, shu mavzudagi bank savollarini beradi.
- Talaffuz brauzer ovozidan. Ovoz bo‘lmasa savol o‘tkaziladi va baholanmaydi.
- Haftalik olimpiada ochiq bankdan tuziladi, shuning uchun savol avval ko‘rilgan bo‘lishi mumkin.
