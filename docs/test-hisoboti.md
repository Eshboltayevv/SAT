# Test hisoboti, 2026-12-23

Muhit: Linux, Node 22, PostgreSQL 16, Chrome. Build qilingan ilovada.

| To‘plam | Natija |
|---|---|
| `npm test` (unit va baza) | 132 / 132 |
| `npm run test:e2e` (brauzer) | 13 / 13 |
| `npm run lint` | xatosiz |
| `npm run typecheck`, `npm run build` | xatosiz |

| Topshiriqdagi talab | Qayerda tekshirildi |
|---|---|
| Osonroq va murakkabroq yo‘lning 4 kombinatsiyasi, 98 noyob savol | `db.test.ts`: 17/18 va 14/15 to‘g‘ri javob chegaralari. **Sintetik savollar bilan** |
| Vaqt tugashi, kech javob, orqaga qaytmaslik | `db.test.ts`, `app.spec.ts` |
| Uzilgan internet, sahifani yangilash, ikki oyna | `app.spec.ts` |
| Kalit brauzerga bormasligi | Baza testi va brauzerdagi barcha sinov javoblari |
| Foydalanuvchilararo ajratish, rollar | Begona sinov, xato, buyurtma va o‘quvchi |
| Yopiq PDF | 403 → to‘lov → 200 → qaytarish → 403 |
| Bir to‘lovdan bitta obuna | 3 parallel + 1 boshqa hodisa → 1 obuna. Bekor qilish, qaytarish, noto‘g‘ri imzo va summa |
| Son javob: kasr, manfiy, o‘nli, yaxlitlash | 17 qabul, 8 rad, 11 format holati |
| Math kalitlari | 40 dan ortiq masala mustaqil ifoda bilan qayta hisoblandi |
| 360 px va 1366 px | 13+ sahifa: yonga surilish yo‘q, skrinshotlar ko‘zdan kechirildi |
| PDF ochilishi, o‘zbek harflari | 3 fayl render qilib ko‘rildi, mundarija raqamlari sahifaga mos |

## 2-bosqich talablari

| Talab | Natija |
|---|---|
| Eski hisob, obuna, tarix, eski va yangi tarif birga | A sxemadagi bazadan ko‘chirish va qaytarish sinaldi |
| “at least” ikki marta | Bitta yozuv. 5 xil apostrof bilan qidiruv ishlaydi |
| 1/3/7/14/30, yarim tun, takroriy yuborish | Vaqt sun’iy boshqarildi |
| Bank yetmasa tanlov, kalit aralashtirishdan keyin | 200 xil urug‘da kalit o‘zgarmadi |
| A/B/C/D: savol, blanka, kalit soni | 40 / 40 / 40. O‘quvchi PDF ida kalit yo‘q |
| Begona va muddati o‘tgan havola | 404. Muddat tekshiruvi kodda, brauzerda alohida sinalmagan |
| Math Only: ikki yo‘l, 44 savol, 70 daqiqa | Sintetik bankda |
| Ustoz → guruh → o‘quvchi → PDF/XLSX, ikki guruh | O‘tdi. Excelda `=HYPERLINK` matn bo‘lib qoladi |
| AI kalitsiz, OCR noaniqligi, bot uzilishi, obuna tugashi | O‘tdi |
| 360, 768, 1366 px | 27 sahifa yonga surilmaydi. Skrinshotlardan 11 tasi ko‘zdan kechirildi |
| 10 va 100 savolli PDF | Birinchi, o‘rta, oxirgi betlar rasmga aylantirib ko‘rildi |

**2-bosqichda topilib tuzatilgan:** tarqatmani ko‘rish sahifasi ma’lumotida yechim qolib ketgani (PDF toza edi), OCR ning build dan keyin ishlamagani, 360 px da filtr surilishi, bepul kitobda o‘qilgan foiz noto‘g‘riligi, skanerda `2n` kabi noma’lum va uzun minus tanilmasligi.

**1-bosqichda topilib tuzatilgan:** PDFda ikki xonali savol raqamining kesilishi, tor lentada yozuvning sig‘masligi, kalkulyator savolni to‘sib qo‘yishi, matnlarda aralash apostrof, voronkada 100% dan oshgan ulush, taxminiy javoblar ko‘p bo‘lganda qo‘shimcha savol taklif qilinmasligi.

**Sinalmagan:** Windows, haqiqiy telefon, Safari va Firefox, ekran o‘quvchi, yuklama, zaxiradan tiklash, jonli to‘lov, haqiqiy o‘quvchilar.
