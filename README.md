# Zina Prep

Digital SATga o‘zbek tilida tayyorlaydigan platforma. Hozirgi holat: **lokal demo, 2-bosqich funksiyalari bilan**. Kontentni inson ekspert tekshirmagan, to‘lovlar sinov rejimida. Nima tayyor va nima yo‘qligi: [PROGRESS.md](PROGRESS.md).

![Bosh sahifa](docs/rasm/bosh.jpg)

| Bugungi reja | Darslar | Lug‘at |
|---|---|---|
| ![](docs/rasm/bugun.jpg) | ![](docs/rasm/darslar.jpg) | ![](docs/rasm/lugat.jpg) |

## Havola orqali tekshirish (hech narsa o‘rnatmasdan)

[![Codespaces’da ochish](https://github.com/codespaces/badge.svg)](https://codespaces.new/Eshboltayevv/SAT?quickstart=1)

1. Yuqoridagi tugmani bosing va GitHub hisobingiz bilan **Create codespace** ni tanlang.
2. Birinchi tayyorlanish bir necha daqiqa oladi. Pastdagi oynada `Ready` chiqqach, sayt yangi oynada ochiladi. Ochilmasa: **PORTS** bo‘limi, 3000-port, globus belgisi.
3. **Kirish** sahifasida O‘quvchi, O‘qituvchi yoki Administrator tugmasini bosing.

Bu shaxsiy sinov nusxasi: manzilni faqat siz ochasiz. Ishlatib bo‘lgach, https://github.com/codespaces sahifasida to‘xtating, aks holda bepul soatlaringiz sarflanadi.

## Ishga tushirish (Windows, macOS, Linux)

Kerak: [Node.js](https://nodejs.org) 22 LTS (kamida 20.19). Docker yoki PostgreSQL o‘rnatish shart emas.

```bash
npm install
npm run dev
```

Brauzerda http://localhost:3000 ni oching. Birinchi ishga tushirish `.env` ni yaratadi, lokal PostgreSQL ni `.pgdata` papkasida ko‘taradi, jadvallarni ochadi va demo kontentni yuklaydi. To‘xtatish: Ctrl+C.

Demo hisoblar (parol `.env` dagi `SEED_DEMO_PASSWORD`, boshida `demo-parol-2026`):

| Email | Rol |
|---|---|
| oquvchi@demo.uz | O‘quvchi |
| ustoz@demo.uz | O‘qituvchi, shu o‘quvchi biriktirilgan |
| admin@demo.uz | Administrator: voronka, tekshiruv navbati, import |

## Buyruqlar

| Buyruq | Vazifa |
|---|---|
| `npm run dev` | Baza, migratsiya, seed va ishlab chiqish serveri |
| `npm run build`, keyin `npm start` | Yig‘ilgan versiya |
| `npm run setup` | Faqat bazani tayyorlash |
| `npm run migrate`, `npm run seed` | Alohida qadamlar (baza ishlab turganda: `npm run db`) |
| `npm test` | Unit va baza testlari (o‘zining vaqtinchalik bazasida) |
| `npx playwright install chromium`, `npm run build`, `npm run test:e2e` | Brauzer testlari |
| `npm run pdf` | Qo‘llanmalarni `storage/` ga qayta chiqarish |
| `npm run reports` | `docs/*.csv` va import namunalarini yangilash |
| `npm run lint`, `npm run typecheck` | Kod tekshiruvi |
| `npm run cleanup` | Muddati o‘tgan mehmon va vaqtinchalik PDF larni o‘chirish (kunlik) |
| `npm run telegram:daily` | Rozilik berganlarga kunlik xabar (soatlik; `TELEGRAM_SEND=1` bo‘lmasa yubormaydi) |

## Yangilash (A bosqichdan 2-bosqichga)

1. Serverni to‘xtating va `.pgdata` papkasidan nusxa oling.
2. Yangi fayllarni joyiga qo‘ying, `npm install`, keyin `npm run dev`. `0002_phase2` migratsiyasi o‘zi qo‘llanadi: faqat yangi ustun va jadval qo‘shadi.
3. `.env` ga yangi qatorlarni `.env.example` dan ko‘chiring. Hammasi ixtiyoriy.

**Qaytarish:** serverni to‘xtating, `.pgdata` nusxasini joyiga qaytaring va eski kodni ishlating. Nusxa bo‘lmasa, `prisma/migrations/0002_phase2/down.sql` 2-bosqich jadvallarini o‘chiradi, eski ma’lumotga tegmaydi. Bitta modulni o‘chirish uchun migratsiyani qaytarish shart emas: `.env` da `FEATURE_OFF="telegram,contest"`.

## Muammo chiqsa

- **3000-port band:** PowerShell da `$env:PORT=3001; npm run dev`.
- **5544-port band:** skript bo‘sh portni o‘zi topib, `.env` ga yozadi.
- **Baza ishga tushmasa:** PostgreSQL jurnali xato matnida chiqadi (`.pgdata/server.log`). Administrator hisobi qo‘llanadi: Windows’da baza `pg_ctl` orqali ishga tushadi.
- **Papka Google Drive yoki OneDrive ichida:** `npm install` sekinlashadi, baza buzilishi mumkin. Loyihani oddiy diskka ko‘chiring yoki `.env` ga `PGDATA_DIR=C:\zina-pg` qo‘shing.
- **PDF tayyorlanmasa:** Edge yoki Chrome topilmagan. `.env` da `CHROME_PATH` ga brauzer yo‘lini yozing.
- **Docker afzal bo‘lsa:** `docker compose up -d`, keyin `npm run dev`.

## Tuzilma

```
content/   savollar, darslar, qo‘llanmalar, lug‘at, dastur, kutubxona (yagona manba)
prisma/    ma’lumot modeli va SQL migratsiyalar
src/lib    sof mantiq: son javob, reja, kalkulyator, konfiguratsiya
src/server sinov dvigateli, o‘qish yo‘li, to‘lov, import, tekshiruv navbati
src/app    sahifalar va bitta API kirish nuqtasi
storage/   yopiq PDF fayllar (public papkada emas)
docs/      tadqiqot, qamrov, huquqlar reyestri, biznes hujjatlari, test hisoboti
```

## Muhim qoidalar

- `CONTENT_MODE=live` da faqat ikki xil inson tasdiqlagan (`PUBLISHED`) kontent chiqadi. Hozir u rejimda sayt bo‘sh bo‘ladi, bu to‘g‘ri.
- Savolni tahrirlash yangi versiya ochadi, eski natijalar eski versiyada qoladi.
- Sinov vaqti serverda. Kalit va yechim sinov tugamaguncha brauzerga yuborilmaydi.
- Migratsiyani qo‘llangandan keyin o‘zgartirmang: `prisma/migrations/0002_nom/migration.sql` qo‘shing va `schema.prisma` ni moslang. Test ularning mosligini tekshiradi.
