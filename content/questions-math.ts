import { maker, type Item } from './types';
const D = maker('DIAGNOSTIC'), L = maker('LESSON'), R = maker('REVIEW'), X = maker('EXAM');
const P = 'M.PSD.PCT', N = 'M.ALG.LIN1';

export const MATH: Item[] = [
  // ---------- Diagnostika (10) ----------
  D('DM01', 'M.FND.ARITH', 1, 'core', {
    stem: 'What is the value of $-3 + \\frac{1}{2} \\cdot 8$?',
    choices: [['$-20$', "Avval qo‘shib, keyin ko‘paytirilgan: amallar tartibi buzilgan."], ['$-7$', "4 ning ishorasi almashib ketgan: −3 − 4."], ['$1$', ''], ['$7$', "−3 o‘rniga 3 olingan."]], a: 'C', calc: -3 + 0.5 * 8,
    en: 'Multiply first: $\\frac{1}{2} \\cdot 8 = 4$. Then $-3 + 4 = 1$.', uz: "Avval ko‘paytirish: $\\frac{1}{2} \\cdot 8 = 4$. Keyin $-3 + 4 = 1$.",
    hints: ["Qaysi amal birinchi bajariladi: qo‘shishmi, ko‘paytirishmi?", '8 ning yarmini toping, keyin −3 ga qo‘shing.'] }),
  D('DM02', P, 2, 'pair-uz', {
    stem: "Telefon g‘ilofi 25% chegirmadan keyin 60 ming so‘m turadi. Uning chegirmadan oldingi narxi necha ming so‘m bo‘lgan?",
    choices: [['$45$', "60 dan yana 25% ayirilgan."], ['$75$', "Yangi narxga 25% qo‘shilgan, lekin foiz asl narxdan olingan."], ['$80$', ''], ['$85$', "60 ga 25 soni qo‘shilgan: foiz va ming so‘m aralashgan."]], a: 'C', calc: 60 / 0.75,
    en: '60 is 75% of the original price, so $0.75x = 60$ and $x = 80$.', uz: "60 ming asl narxning 75 foizi: $0.75x = 60$, $x = 80$.",
    hints: ['Chegirmadan keyin asl narxning necha foizi qoldi?', '$0.75x = 60$ tenglamani yeching.'] }),
  D('DM03', P, 2, 'pair-en', {
    stem: 'After a 20% discount, a backpack costs 96 thousand soums. What was the price, in thousands of soums, before the discount?',
    choices: [['$76.8$', "96 dan yana 20% ayirilgan."], ['$115.2$', "Yangi narxga 20% qo‘shilgan. Foiz esa asl narxdan olingan."], ['$116$', "96 ga 20 soni qo‘shilgan."], ['$120$', '']], a: 'D', calc: 96 / 0.8,
    en: '96 is 80% of the original price, so $0.8x = 96$ and $x = 120$.', uz: "96 ming asl narxning 80 foizi: $0.8x = 96$, $x = 120$.",
    hints: ['"after" va "before" so‘zlari qaysi narxni bildiradi?', '$0.8x = 96$ tenglamani yeching.'] }),
  D('DM04', N, 1, 'core', {
    stem: 'If $3x + 7 = 22$, what is the value of $x$?', values: ['5'], calc: (22 - 7) / 3,
    en: 'Subtract 7: $3x = 15$. Divide by 3: $x = 5$.', uz: '7 ni ayiramiz: $3x = 15$. 3 ga bo‘lamiz: $x = 5$.',
    hints: ["Avval 7 dan qutuling.", '$3x = 15$ hosil bo‘ladi.'] }),
  D('DM05', 'M.ALG.FUNC', 2, 'core', {
    stem: 'The graph shows the total cost $y$, in thousands of soums, of a taxi ride of $x$ kilometers. What does the $y$-intercept represent?',
    fig: { kind: 'line', m: 2, b: 6, xMax: 6, yMax: 20, xLabel: 'Distance (km)', yLabel: 'Cost (thousand soums)' },
    choices: [['The cost per kilometer', "Bu og‘ma (slope): har kilometrda qancha qo‘shilishi."], ['The starting fee before any distance is traveled', ''], ['The total length of the ride', "Uzunlik $x$ o‘qida ko‘rsatilgan."], ['The cost of a 6-kilometer ride', "$x = 6$ dagi qiymat boshqa nuqta; $y$-intercept da $x = 0$."]], a: 'B',
    en: 'At the $y$-intercept $x = 0$, so it is the cost before any distance is traveled.', uz: '$y$-intercept nuqtasida $x = 0$, ya’ni yo‘l yurilmagan. Demak bu boshlang‘ich to‘lov.',
    hints: ['Grafik $y$ o‘qini kesgan joyda $x$ nechaga teng?', '$x = 0$ kilometr nimani anglatadi?'] }),
  D('DM06', 'M.ALG.INEQ', 2, 'core', {
    stem: 'A library allows a student to borrow at most 6 books. Dilnoza has already borrowed 2 books. If she borrows $n$ more books, which inequality must be true?',
    choices: [['$n + 2 < 6$', '"At most 6" 6 ning o‘zini ham o‘z ichiga oladi, shuning uchun $\\le$ kerak.'], ['$n + 2 \\le 6$', ''], ['$n + 2 \\ge 6$', '"At most" ko‘pi bilan degani; $\\ge$ esa kamida.'], ['$n - 2 \\le 6$', "Olingan 2 kitob ayirilmaydi, qo‘shiladi."]], a: 'B',
    en: '"At most 6" means less than or equal to 6. The total is $n + 2$, so $n + 2 \\le 6$.', uz: '"At most 6" — ko‘pi bilan 6, ya’ni $\\le 6$. Jami kitob $n + 2$, demak $n + 2 \\le 6$.',
    hints: ['"At most" kamidami yoki ko‘pi bilanmi?', 'Jami kitoblar soni $n + 2$.'] }),
  D('DM07', 'M.ADV.NLEQ', 2, 'core', {
    stem: 'What is the positive solution to $x^2 - 2x - 15 = 0$?', values: ['5'], calc: 1 + Math.sqrt(16),
    en: 'Factor: $(x - 5)(x + 3) = 0$, so $x = 5$ or $x = -3$. The positive solution is 5.', uz: "Ko‘paytuvchilarga ajratamiz: $(x - 5)(x + 3) = 0$. Musbat ildiz 5.",
    hints: ["Ko‘paytmasi −15, yig‘indisi −2 bo‘lgan ikki son qaysi?", '$(x - 5)(x + 3) = 0$.'] }),
  D('DM08', 'M.PSD.RATIO', 1, 'core', {
    stem: 'A printer prints 45 pages in 3 minutes. At this rate, how many pages does it print in 8 minutes?', values: ['120'], calc: (45 / 3) * 8,
    en: 'The rate is $45 \\div 3 = 15$ pages per minute, and $15 \\cdot 8 = 120$.', uz: 'Bir daqiqada $45 \\div 3 = 15$ bet. 8 daqiqada $15 \\cdot 8 = 120$ bet.',
    hints: ['Avval bir daqiqadagi betlar sonini toping.', '15 bet/daqiqa ni 8 ga ko‘paytiring.'] }),
  D('DM09', 'M.PSD.DATA', 2, 'core', {
    stem: 'The table shows how 40 students travel to school. If one student is selected at random, what is the probability that the student walks?',
    fig: { kind: 'table', head: ['Travel method', 'Students'], rows: [['Walk', 14], ['Bus', 18], ['Car', 8]] },
    choices: [['$\\frac{7}{20}$', ''], ['$\\frac{7}{13}$', "14 ni qolgan 26 ga bo‘lgan. Maxrajda jami 40 turishi kerak."], ['$\\frac{9}{20}$', "Bu avtobusda keladiganlar ulushi (18/40)."], ['$\\frac{13}{20}$', "Bu piyoda kelmaydiganlar ulushi (26/40)."]], a: 'A', calc: 14 / 40,
    en: '14 of the 40 students walk: $\\frac{14}{40} = \\frac{7}{20}$.', uz: '40 o‘quvchidan 14 tasi piyoda keladi: $\\frac{14}{40} = \\frac{7}{20}$.',
    hints: ["Maxrajga jami o‘quvchilar soni yoziladi.", '$\\frac{14}{40}$ ni qisqartiring.'] }),
  D('DM10', 'M.GEO.TRI', 2, 'core', {
    stem: 'In the right triangle shown, what is the value of $c$?', fig: { kind: 'triangle', a: '9', b: '12', c: 'c' }, values: ['15'], calc: Math.hypot(9, 12),
    en: '$c^2 = 9^2 + 12^2 = 81 + 144 = 225$, so $c = 15$.', uz: 'Pifagor teoremasi: $c^2 = 81 + 144 = 225$, $c = 15$.',
    hints: ["To‘g‘ri burchakli uchburchakda $a^2 + b^2 = c^2$.", '$81 + 144 = 225$.'] }),
  D('DM11', 'M.FND.ARITH', 1, 'extra', {
    stem: 'Which value is equal to $\\frac{2}{3} \\div \\frac{4}{9}$?',
    choices: [['$\\frac{8}{27}$', "Bo‘lish o‘rniga ko‘paytirilgan: ikkinchi kasr ag‘darilmagan."], ['$\\frac{2}{3}$', "Ikkinchi kasr o‘rniga birinchisi ag‘darilgan: $\\frac{3}{2} \\cdot \\frac{4}{9}$."], ['$\\frac{3}{2}$', ''], ['$6$', "Suratdagi 4 e’tibordan chetda qolgan: $\\frac{2}{3} \\cdot 9$."]], a: 'C', calc: (2 / 3) / (4 / 9),
    en: '$\\frac{2}{3} \\cdot \\frac{9}{4} = \\frac{18}{12} = \\frac{3}{2}$.', uz: "Ikkinchi kasrni ag‘darib ko‘paytiramiz: $\\frac{2}{3} \\cdot \\frac{9}{4} = \\frac{3}{2}$.",
    hints: ["Kasrga bo‘lish — ag‘darilgan kasrga ko‘paytirish.", '$\\frac{2}{3} \\cdot \\frac{9}{4}$.'] }),
  D('DM12', N, 1, 'extra', {
    stem: 'If $4(x - 2) = 20$, what is the value of $x$?', values: ['7'], calc: 20 / 4 + 2,
    en: 'Divide by 4: $x - 2 = 5$. Then $x = 7$.', uz: "4 ga bo‘lamiz: $x - 2 = 5$, $x = 7$.",
    hints: ["Ikkala tomonni 4 ga bo‘lib ko‘ring.", '$x - 2 = 5$.'] }),

  // ---------- Dars: Foiz va asl narx ----------
  L('PCT-G1', P, 1, 'guided', {
    stem: 'A shirt that originally costs 150 thousand soums is discounted by 10%. What is the new price, in thousands of soums?',
    fig: { kind: 'tape', parts: [{ label: '90% paid', value: 90, tone: 'on' }, { label: '10% off', value: 10, tone: 'off' }], caption: 'Whole tape = original price' },
    choices: [['$135$', ''], ['$140$', "150 dan 10 soni ayirilgan. 10% esa 150 ning o‘ndan biri."], ['$149$', "Foiz o‘rniga 1 ayirilgan."], ['$165$', '10% ayirilish o‘rniga qo‘shilgan.']], a: 'A', calc: 150 * 0.9,
    en: 'A 10% discount leaves 90%: $0.9 \\cdot 150 = 135$.', uz: '10% chegirmadan keyin 90% qoladi: $0.9 \\cdot 150 = 135$.',
    hints: ['Chegirmadan keyin asl narxning necha foizi qoladi?', '150 ning 90 foizini toping.'] }),
  L('PCT-G2', P, 1, 'guided', {
    stem: 'A price increased by 25% and is now 50 thousand soums. Which equation can be used to find the original price $x$, in thousands of soums?',
    choices: [['$0.25x = 50$', "Bu yangi narx asl narxning choragi degani."], ['$0.75x = 50$', '"Increased by" oshgan degani; 0.75 esa kamayishni bildiradi.'], ['$1.25x = 50$', ''], ['$x + 25 = 50$', "25% soni emas, $x$ ning 25 foizi qo‘shiladi."]], a: 'C',
    en: 'The new price is $100\\% + 25\\% = 125\\%$ of $x$, so $1.25x = 50$.', uz: "Yangi narx asl narxning $100\\% + 25\\% = 125\\%$ i: $1.25x = 50$.",
    hints: ['"Increased by 25%" dan keyin necha foiz bo‘ladi?', "125% ni o‘nli kasrga aylantiring: 1.25."] }),
  L('PCT-G3', P, 2, 'guided', {
    stem: 'After a 30% discount, a ticket costs 84 thousand soums. What was the original price, in thousands of soums?', values: ['120'], calc: 84 / 0.7,
    en: '$0.7x = 84$, so $x = 84 \\div 0.7 = 120$.', uz: '84 ming asl narxning 70 foizi: $0.7x = 84$, $x = 120$. Tekshiruv: $120 \\cdot 0.7 = 84$.',
    hints: ['30% chegirmadan keyin 70% qoldi.', '$0.7x = 84$.'] }),
  L('PCT-I1', P, 1, 'indep', {
    stem: 'What is 35% of 80?', values: ['28'], calc: 0.35 * 80,
    en: '$0.35 \\cdot 80 = 28$.', uz: '35% = 0.35. $0.35 \\cdot 80 = 28$.', hints: ["35% ni o‘nli kasrga aylantiring.", '$0.35 \\cdot 80$.'] }),
  L('PCT-I2', P, 2, 'indep', {
    stem: 'The number of members in a club decreased from 60 to 45. By what percent did the number of members decrease?',
    choices: [['$15\\%$', "15 — kishilar soni, foiz emas."], ['$25\\%$', ''], ["$33\\frac{1}{3}\\%$", "15 yangi songa (45) bo‘lingan. Maxrajda boshlang‘ich son 60 turadi."], ['$75\\%$', "Bu qolgan a’zolar ulushi: 45/60."]], a: 'B', calc: ((60 - 45) / 60) * 100,
    en: 'The change is 15, and $\\frac{15}{60} = 0.25 = 25\\%$.', uz: "O‘zgarish 15. Uni boshlang‘ich songa bo‘lamiz: $\\frac{15}{60} = 25\\%$.",
    hints: ["Foiz o‘zgarish = o‘zgarish / boshlang‘ich qiymat.", '$\\frac{15}{60}$.'] }),
  L('PCT-I3', P, 2, 'indep', {
    stem: 'A 12% tax is added to a price of 250 thousand soums. What is the total, in thousands of soums?', values: ['280'], calc: 250 * 1.12,
    en: '$1.12 \\cdot 250 = 280$.', uz: "Jami 112%: $1.12 \\cdot 250 = 280$.", hints: ["Soliq qo‘shiladi: 100% + 12%.", '$1.12 \\cdot 250$.'] }),
  L('PCT-I4', P, 2, 'indep', {
    stem: 'After a 15% increase, a monthly fee is 230 thousand soums. What was the fee before the increase, in thousands of soums?',
    choices: [['$195.5$', "230 dan 15% ayirilgan. 15% esa eski narxdan hisoblangan."], ['$200$', ''], ['$215$', "230 dan 15 soni ayirilgan."], ['$264.5$', 'Yangi narxga yana 15% qo‘shilgan.']], a: 'B', calc: 230 / 1.15,
    en: '$1.15x = 230$, so $x = 200$.', uz: "$1.15x = 230$, $x = 200$. Tekshiruv: $200 \\cdot 1.15 = 230$.", hints: ['Yangi to‘lov eskisining necha foizi?', '$1.15x = 230$.'] }),
  L('PCT-I5', P, 3, 'indep', {
    stem: 'A price is increased by 20%, and the new price is then decreased by 20%. The final price is what percent of the original price?',
    choices: [['$80\\%$', "Faqat kamayish hisobga olingan."], ['$96\\%$', ''], ['$100\\%$', "Ikki foiz har xil asosdan olinadi, shuning uchun bir-birini yo‘qotmaydi."], ['$104\\%$', "4% farq to‘g‘ri, lekin narx oshmaydi, kamayadi."]], a: 'B', calc: 1.2 * 0.8 * 100,
    en: '$1.2 \\cdot 0.8 = 0.96$, which is 96%.', uz: "$1.2 \\cdot 0.8 = 0.96$, ya’ni 96%. Ikkinchi 20% kattaroq narxdan olinadi.", hints: ['Asl narxni 100 deb oling.', '100 → 120 → 120 ning 80 foizi.'] }),
  L('PCT-F1', P, 2, 'final', {
    stem: 'A jacket costs 240,000 soums after a 20% discount. What was its original price, in soums?',
    choices: [['$192{,}000$', "Yangi narxdan yana 20% ayirilgan."], ['$260{,}000$', "Foiz o‘rniga 20 ming so‘m qo‘shilgan."], ['$288{,}000$', "Chegirmadan keyingi narxga 20% qo‘shilgan."], ['$300{,}000$', '']], a: 'D', calc: 240000 / 0.8,
    en: '$0.8x = 240{,}000$, so $x = 300{,}000$. Check: $300{,}000 \\cdot 0.8 = 240{,}000$.', uz: '240 000 asl narxning 80 foizi. $0.8x = 240\\,000$, $x = 300\\,000$. Tekshiruv: $300\\,000 \\cdot 0.8 = 240\\,000$.',
    hints: ['"after" va "original" so‘zlarini ajrating.', '$0.8x = 240000$.'] }),
  L('PCT-F2', P, 3, 'final', {
    stem: 'A town had 8,000 residents in 2015. The population decreased to 6,800 by 2020. By what percent did the population decrease?', values: ['15'], calc: (1200 / 8000) * 100,
    en: 'The change is 1,200, and $\\frac{1200}{8000} = 0.15 = 15\\%$.', uz: '"Decreased to" — yangi qiymat 6 800. O‘zgarish 1 200, $\\frac{1200}{8000} = 15\\%$.', hints: ['"Decreased to" va "decreased by" farqini eslang.', '$\\frac{1200}{8000}$.'] }),
  R('PCT-R1', P, 2, 'review', {
    stem: 'After a 40% discount, a course costs 180 thousand soums. What was the original price, in thousands of soums?', values: ['300'], calc: 180 / 0.6,
    en: '$0.6x = 180$, so $x = 300$.', uz: '180 ming asl narxning 60 foizi: $0.6x = 180$, $x = 300$.', hints: ['40% chegirmadan keyin necha foiz qoladi?', '$0.6x = 180$.'] }),
  R('PCT-R2', P, 2, 'review', {
    stem: 'A tree was 160 centimeters tall last year. It is now 200 centimeters tall. By what percent did its height increase?',
    choices: [['$20\\%$', "40 yangi balandlikka (200) bo‘lingan."], ['$25\\%$', ''], ['$40\\%$', "40 — santimetr, foiz emas."], ['$125\\%$', "Bu yangi balandlikning eskisiga nisbati, o‘sish emas."]], a: 'B', calc: (40 / 160) * 100,
    en: '$\\frac{40}{160} = 0.25 = 25\\%$.', uz: "O‘sish 40 sm, boshlang‘ich balandlik 160: $\\frac{40}{160} = 25\\%$.", hints: ["Maxrajga qaysi balandlik qo‘yiladi?", '$\\frac{40}{160}$.'] }),

  // ---------- Dars: Chiziqli tenglama ----------
  L('LIN-G1', N, 1, 'guided', {
    stem: 'If $5x - 4 = 21$, what is the value of $x$?', values: ['5'], calc: 25 / 5,
    en: 'Add 4: $5x = 25$. Divide by 5: $x = 5$.', uz: "4 ni qo‘shamiz: $5x = 25$. 5 ga bo‘lamiz: $x = 5$.", hints: ['−4 dan qutulish uchun nima qilasiz?', '$5x = 25$.'] }),
  L('LIN-G2', N, 1, 'guided', {
    stem: 'Seven less than twice a number $n$ is 15. Which equation represents this situation?',
    choices: [['$7 - 2n = 15$', '"7 less than" da 7 keyin ayiriladi, tartib teskari.'], ['$2n - 7 = 15$', ''], ['$2(n - 7) = 15$', "Avval ikkilantiriladi, keyin 7 ayiriladi. Qavs tartibni buzadi."], ['$2n + 7 = 15$', '"less than" ayirishni bildiradi.']], a: 'B',
    en: '"Twice a number" is $2n$; "seven less than" it is $2n - 7$.', uz: '"Twice a number" — $2n$. "Seven less than" undan 7 ayirilgan: $2n - 7 = 15$.', hints: ['"5 less than 12" nechaga teng: 7 mi, −7 mi?', 'Avval $2n$ ni yozing, keyin undan 7 ni ayiring.'] }),
  L('LIN-G3', N, 2, 'guided', {
    stem: 'If $7x + 3 = 4x + 18$, what is the value of $x$?', values: ['5'], calc: 15 / 3,
    en: 'Subtract $4x$: $3x + 3 = 18$. Then $3x = 15$ and $x = 5$.', uz: "$4x$ ni ayiramiz: $3x + 3 = 18$. $3x = 15$, $x = 5$.", hints: ["Noma’lumlarni bir tomonga yig‘ing.", '$3x = 15$.'] }),
  L('LIN-I1', N, 1, 'indep', {
    stem: 'If $\\frac{x}{4} + 2 = 9$, what is the value of $x$?', values: ['28'], calc: 7 * 4,
    en: 'Subtract 2: $\\frac{x}{4} = 7$. Multiply by 4: $x = 28$.', uz: "2 ni ayiramiz: $\\frac{x}{4} = 7$. 4 ga ko‘paytiramiz: $x = 28$.", hints: ['Avval 2 ni ayiring.', '$\\frac{x}{4} = 7$.'] }),
  L('LIN-I2', N, 2, 'indep', {
    stem: 'A gym charges a one-time fee of 80 thousand soums and 120 thousand soums per month. Aziz has paid a total of 560 thousand soums. For how many months has he paid?',
    choices: [['$3$', "4 oy uchun yetadi: $80 + 480 = 560$."], ['$4$', ''], ['$4\\frac{2}{3}$', "Bir martalik to‘lov ayirilmagan: 560/120."], ['$5\\frac{1}{3}$', "80 ayirilish o‘rniga qo‘shilgan: 640/120."]], a: 'B', calc: (560 - 80) / 120,
    en: '$80 + 120m = 560$, so $120m = 480$ and $m = 4$.', uz: "$80 + 120m = 560$. $120m = 480$, $m = 4$.", hints: ['"One-time" necha marta to‘lanadi? "Per month"-chi?', '$80 + 120m = 560$.'] }),
  L('LIN-I3', N, 2, 'indep', {
    stem: 'If $3(2x - 5) = 9$, what is the value of $2x$?',
    choices: [['$3$', "Bu $2x - 5$ ning qiymati."], ['$4$', "Bu $x$ ning qiymati. Savol $2x$ ni so‘raydi."], ['$8$', ''], ['$14$', "Qavs ochilganda 5 ga 3 ko‘paytirilmagan: $6x - 5 = 9$ dan 14 chiqadi."]], a: 'C', calc: 3 + 5,
    en: 'Divide by 3: $2x - 5 = 3$, so $2x = 8$.', uz: "3 ga bo‘lamiz: $2x - 5 = 3$, $2x = 8$. Savolda $x$ emas, $2x$ so‘ralgan.", hints: ["Savol nimani so‘rayapti: $x$ nimi yoki $2x$ nimi?", '$2x - 5 = 3$.'] }),
  L('LIN-I4', N, 2, 'indep', {
    stem: 'If $-2x + 9 = 1 + 3x$, what is the value of $x$?', values: ['8/5', '1.6'], calc: 8 / 5,
    en: 'Add $2x$ and subtract 1: $8 = 5x$, so $x = \\frac{8}{5}$.', uz: "$2x$ ni qo‘shib, 1 ni ayiramiz: $8 = 5x$, $x = \\frac{8}{5}$. 8/5 yoki 1.6 deb yozish mumkin.", hints: ["$2x$ ni ikkala tomonga qo‘shing.", '$8 = 5x$.'] }),
  L('LIN-I5', N, 3, 'indep', {
    stem: 'In the equation $4x + 6 = 2(2x + k)$, $k$ is a constant. The equation has infinitely many solutions. What is the value of $k$?', values: ['3'], calc: 6 / 2,
    en: 'Expand: $4x + 6 = 4x + 2k$. Both sides are identical when $2k = 6$, so $k = 3$.', uz: "Qavsni ochamiz: $4x + 6 = 4x + 2k$. Cheksiz ko‘p yechim bo‘lishi uchun ikki tomon bir xil: $2k = 6$, $k = 3$.", hints: ["Cheksiz ko‘p yechim: ikkala tomon aynan bir xil.", '$2k = 6$.'] }),
  L('LIN-F1', N, 2, 'final', {
    stem: 'A phone plan costs 40 thousand soums per month plus 2 thousand soums for each extra gigabyte. Last month the total was 58 thousand soums. How many extra gigabytes were used?', values: ['9'], calc: 18 / 2,
    en: '$40 + 2g = 58$, so $2g = 18$ and $g = 9$.', uz: '$40 + 2g = 58$. $2g = 18$, $g = 9$.', hints: ["O‘zgarmas to‘lov qaysi, har gigabaytga bog‘liq qismi qaysi?", '$40 + 2g = 58$.'] }),
  L('LIN-F2', N, 2, 'final', {
    stem: 'If $\\frac{2x + 1}{3} = 5$, what is the value of $x$?',
    choices: [['$2$', "3 ga ko‘paytirilmagan: $2x + 1 = 5$ deb olingan."], ['$7$', ''], ['$8$', "1 ayirilish o‘rniga qo‘shilgan: $2x = 16$."], ['$14$', "Bu $2x$ ning qiymati."]], a: 'B', calc: (5 * 3 - 1) / 2,
    en: 'Multiply by 3: $2x + 1 = 15$. Then $2x = 14$ and $x = 7$.', uz: "3 ga ko‘paytiramiz: $2x + 1 = 15$. $2x = 14$, $x = 7$.", hints: ['Maxrajdagi 3 dan qutuling.', '$2x + 1 = 15$.'] }),
  R('LIN-R1', N, 2, 'review', {
    stem: 'Five more than three times a number is 32. What is the number?', values: ['9'], calc: 27 / 3,
    en: '$3n + 5 = 32$, so $3n = 27$ and $n = 9$.', uz: '$3n + 5 = 32$. $3n = 27$, $n = 9$.', hints: ['"Three times a number" ni $3n$ deb yozing.', '$3n + 5 = 32$.'] }),
  R('LIN-R2', N, 2, 'review', {
    stem: 'If $6x - 5 = 2x + 11$, what is the value of $x$?',
    choices: [['$\\frac{3}{2}$', "5 qo‘shilish o‘rniga ayirilgan: $4x = 6$."], ['$2$', "$2x$ ayirilish o‘rniga qo‘shilgan: $8x = 16$."], ['$4$', ''], ['$16$', "Bu $4x$ ning qiymati."]], a: 'C', calc: 16 / 4,
    en: '$4x = 16$, so $x = 4$.', uz: "$2x$ ni ayirib, 5 ni qo‘shamiz: $4x = 16$, $x = 4$.", hints: ["$x$ larni chap, sonlarni o‘ng tomonga yig‘ing.", '$4x = 16$.'] }),

  // ---------- Qisqa sinov ----------
  X('XM11', N, 2, 'base', {
    stem: 'If $9 - 2x = 3x - 16$, what is the value of $x$?',
    choices: [['$-7$', "9 − 16 hisoblangan: 16 ning ishorasi almashmagan va $5x$ ni 5 ga bo‘lish unutilgan."], ['$1$', "$5x$ o‘rniga $25$ ga bo‘lingan."], ['$5$', ''], ['$25$', "Bu $5x$ ning qiymati."]], a: 'C', calc: 25 / 5,
    en: '$25 = 5x$, so $x = 5$.', uz: "$2x$ va 16 ni qo‘shamiz: $25 = 5x$, $x = 5$.", hints: ['', ''] }),
  X('XM12', 'M.ADV.NLEQ', 2, 'base', {
    stem: 'What is the sum of the solutions to $x^2 - 9x + 14 = 0$?', values: ['9'], calc: 2 + 7,
    en: '$(x - 2)(x - 7) = 0$, so the solutions are 2 and 7, and their sum is 9.', uz: '$(x - 2)(x - 7) = 0$. Ildizlar 2 va 7, yig‘indisi 9.', hints: ['', ''] }),
  X('XM13', P, 2, 'base', {
    stem: 'After a 5% discount, a laptop bag costs 190 thousand soums. What was the original price, in thousands of soums?',
    choices: [['$180.5$', "190 dan yana 5% ayirilgan."], ['$195$', "190 ga 5 soni qo‘shilgan."], ['$199.5$', "190 ga 5% qo‘shilgan; foiz esa asl narxdan olingan."], ['$200$', '']], a: 'D', calc: 190 / 0.95,
    en: '$0.95x = 190$, so $x = 200$.', uz: '$0.95x = 190$, $x = 200$.', hints: ['', ''] }),
  X('XM14', 'M.GEO.TRI', 2, 'base', {
    stem: 'In a right triangle, one leg has length 8 and the hypotenuse has length 17. What is the length of the other leg?', values: ['15'], calc: Math.sqrt(17 ** 2 - 64),
    en: '$17^2 - 8^2 = 289 - 64 = 225$, and $\\sqrt{225} = 15$.', uz: '$17^2 - 8^2 = 225$, $\\sqrt{225} = 15$.', hints: ['', ''] }),
  X('XM21', 'M.ALG.FUNC', 1, 'easy', {
    stem: 'The function $f$ is defined by $f(x) = 4x - 3$. What is the value of $f(5)$?', values: ['17'], calc: 17,
    en: '$f(5) = 4 \\cdot 5 - 3 = 17$.', uz: '$x$ o‘rniga 5 qo‘yamiz: $4 \\cdot 5 - 3 = 17$.', hints: ['', ''] }),
  X('XM22', 'M.ADV.EQUIV', 1, 'easy', {
    stem: 'Which expression is equivalent to $3x^2 + 2x + 5x^2 - 6x$?',
    choices: [['$8x^2 - 4x$', ''], ['$8x^2 + 8x$', "−6x ning ishorasi yo‘qolgan."], ['$8x^4 - 4x$', "O‘xshash hadlar qo‘shilganda daraja o‘zgarmaydi."], ['$4x^3$', "O‘xshash bo‘lmagan hadlar birlashtirilgan."]], a: 'A',
    en: 'Combine like terms: $3x^2 + 5x^2 = 8x^2$ and $2x - 6x = -4x$.', uz: "O‘xshash hadlar: $8x^2$ va $-4x$.", hints: ['', ''] }),
  X('XM23', 'M.PSD.DATA', 1, 'easy', {
    stem: 'The table shows the number of pages Kamola read each day. What is the mean number of pages read per day?',
    fig: { kind: 'table', head: ['Day', 'Pages'], rows: [['Mon', 12], ['Tue', 20], ['Wed', 16], ['Thu', 24]] },
    choices: [['$16$', "16 qatorlardan birining qiymati, o‘rtacha emas."], ['$18$', ''], ['$20$', "Bu ham jadvaldagi bitta qiymat."], ['$24$', "Bu eng katta qiymat."]], a: 'B', calc: 72 / 4,
    en: '$(12 + 20 + 16 + 24) \\div 4 = 72 \\div 4 = 18$.', uz: "Yig‘indi 72, kunlar soni 4: $72 \\div 4 = 18$.", hints: ['', ''] }),
  X('XM31', 'M.ALG.SYS', 3, 'hard', {
    stem: 'In the system $2x + 3y = 12$ and $4x + ky = 7$, $k$ is a constant. The system has no solution. What is the value of $k$?', values: ['6'], calc: (3 * 4) / 2,
    en: 'The lines must be parallel: $\\frac{4}{2} = \\frac{k}{3}$, so $k = 6$. Since $7 \\ne 24$, the lines are distinct.', uz: "Yechim bo‘lmasligi uchun chiziqlar parallel: $\\frac{4}{2} = \\frac{k}{3}$, $k = 6$. O‘ng tomonda $7 \\ne 24$, demak chiziqlar ustma-ust emas.", hints: ['', ''] }),
  X('XM32', 'M.ADV.NLFUNC', 3, 'hard', {
    stem: 'The function $g(x) = (x - 3)^2 + 5$. For what value of $x$ does $g(x)$ reach its minimum?',
    choices: [['$-3$', "$x - 3 = 0$ dan $x = 3$ chiqadi, −3 emas."], ['$3$', ''], ['$5$', "5 — eng kichik qiymatning o‘zi, $x$ emas."], ['$14$', "Bu $g(0)$ ning qiymati."]], a: 'B', calc: 3,
    en: '$(x - 3)^2$ is smallest, 0, when $x = 3$.', uz: '$(x - 3)^2$ ning eng kichik qiymati 0, u $x = 3$ da hosil bo‘ladi.', hints: ['', ''] }),
  X('XM33', 'M.GEO.CIRC', 3, 'hard', {
    stem: 'A circle in the $xy$-plane has equation $x^2 + y^2 - 6x + 4y = 12$. What is the radius of the circle?', values: ['5'], calc: Math.sqrt(12 + 9 + 4),
    en: 'Complete the squares: $(x - 3)^2 + (y + 2)^2 = 12 + 9 + 4 = 25$, so $r = 5$.', uz: "To‘liq kvadratga keltiramiz: $(x - 3)^2 + (y + 2)^2 = 25$, $r = 5$.", hints: ['', ''] }),
];
