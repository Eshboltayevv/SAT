import type { LessonDef } from './blocks';

export const COURSES = [
  { id: 'math-core', title: 'SAT Math: asosdan boshlab', section: 'MATH' },
  { id: 'rw-core', title: 'SAT Reading and Writing: asosdan boshlab', section: 'RW' },
];

export const LESSONS: LessonDef[] = [
  {
    id: 'foiz-asl-narx', course: 'math-core', skill: 'M.PSD.PCT', title: 'Foiz: chegirma va asl narx', position: 1, isFree: true, minutes: 40, prefix: 'PCT',
    goal: "Chegirma yoki o‘sishdan keyingi qiymat berilganda boshlang‘ich qiymatni topasiz.",
    prior: "20% = 0.2 ekanini bilish va $0.8x = 240$ kabi tenglamani yecha olish.",
    terms: [['original price', "asl (boshlang‘ich) narx"], ['discount', 'chegirma'], ['increased by', '... ga oshdi (farq)'], ['decreased to', '... gacha kamaydi (yangi qiymat)'], ['percent of', '... ning foizi']],
    explain: [
      "Foizli masalada bitta savol hamma narsani hal qiladi: **foiz nimadan olinyapti?** Chegirma har doim asl narxdan hisoblanadi, yangi narxdan emas.",
      { fig: { kind: 'tape', parts: [{ label: "80%: to‘lanadi", value: 80, tone: 'on' }, { label: '20%: chegirma', value: 20, tone: 'off' }], caption: 'Butun lenta — original price, ya’ni 100%' } },
      "Lentaga qarang. 20% chegirmadan keyin asl narxning 80 foizi qoladi. Yangi narx = $0.8 \\cdot x$, bu yerda $x$ — asl narx.",
      { rule: "Kamaysa: yangi = $(1 - p) \\cdot x$. Oshsa: yangi = $(1 + p) \\cdot x$. Orqaga qaytish uchun **bo‘lamiz**, foizni qayta qo‘shmaymiz." },
      { h: "Ikki kichik so‘z, ikki xil ma’no" },
      { tbl: { head: ['Inglizcha', "Ma’nosi", 'Misol: 100 dan'], rows: [['decreased **by** 20', '20 ga kamaydi (farq)', '$100 - 20 = 80$'], ['decreased **to** 20', '20 gacha kamaydi (natija)', 'yangi qiymat 20'], ['decreased **by** 20%', '20 foizga kamaydi', '$100 \\cdot 0.8 = 80$']] } },
      "Eng ko‘p uchraydigan xato — yangi narxga o‘sha foizni qayta qo‘shish. 80 ga 20% qo‘shsangiz 96 chiqadi, 100 emas, chunki endi foiz kichikroq sondan olinyapti.",
    ],
    examples: [
      { ex: 'A bag costs 90 thousand soums after a 25% discount. What was the original price, in thousands of soums?', steps: ['**after** — chegirmadan keyin, **original** — chegirmadan oldin.', '25% ketdi, 75% qoldi: $0.75x = 90$.', '$x = 90 \\div 0.75 = 120$.', "Tekshiruv: $120 \\cdot 0.75 = 90$. To‘g‘ri."] },
      { ex: 'The number of visitors increased from 400 to 500. What was the percent increase?', steps: ["O‘zgarish: $500 - 400 = 100$.", "Boshlang‘ich qiymatga bo‘lamiz: $\\frac{100}{400} = 0.25$.", "Javob: 25%. 100 ni 500 ga bo‘lish — tipik xato."] },
    ],
  },
  {
    id: 'chiziqli-tenglama', course: 'math-core', skill: 'M.ALG.LIN1', title: 'Chiziqli tenglama: shartdan tenglamagacha', position: 2, isFree: false, minutes: 40, prefix: 'LIN',
    goal: "Bir noma’lumli tenglamani yechasiz va inglizcha shartni tenglamaga aylantirasiz.",
    prior: "Manfiy sonlar bilan amallar va qavsni ochish.",
    terms: [['solve for x', '$x$ ni toping'], ['less than', '... dan kam (tartib teskari)'], ['twice', 'ikki marta'], ['one-time fee', "bir martalik to‘lov"], ['constant', "o‘zgarmas son"]],
    explain: [
      "Tenglama — muvozanatdagi tarozi. Bir tomonda nima qilsangiz, ikkinchisida ham shuni qilasiz.",
      { rule: "Tartib: 1) qavsni oching, 2) $x$ larni bir tomonga yig‘ing, 3) sonlarni ikkinchi tomonga yig‘ing, 4) $x$ oldidagi songa bo‘ling." },
      { h: 'Inglizcha shartni tarjima qilish' },
      { tbl: { head: ['Ibora', 'Ifoda', 'Eslatma'], rows: [['5 more than $n$', '$n + 5$', "qo‘shish"], ['5 less than $n$', '$n - 5$', "tartib teskari: $5 - n$ emas"], ['twice $n$', '$2n$', ''], ['12 per month for $m$ months', '$12m$', "takrorlanuvchi to‘lov"], ['a one-time fee of 80', '$+ 80$', "bir marta qo‘shiladi"]] } },
      { h: 'Nechta yechim bor?' },
      { ul: ["$x$ lar qisqarmasa — bitta yechim.", "$x$ lar qisqarib, $3 = 7$ kabi noto‘g‘ri tenglik qolsa — yechim yo‘q (**no solution**).", "Ikki tomon aynan bir xil bo‘lsa — cheksiz ko‘p yechim (**infinitely many solutions**)."] },
      "Oxirida savolni qayta o‘qing. SAT ko‘pincha $x$ ni emas, $2x$ yoki $x + 1$ ni so‘raydi.",
    ],
    examples: [
      { ex: 'If $4(x - 3) = 2x + 6$, what is the value of $x$?', steps: ['Qavsni ochamiz: $4x - 12 = 2x + 6$.', '$2x$ ni ayiramiz: $2x - 12 = 6$.', "12 ni qo‘shamiz: $2x = 18$, $x = 9$.", 'Tekshiruv: $4 \\cdot 6 = 24$ va $18 + 6 = 24$.'] },
      { ex: 'A rental costs a one-time fee of 50 thousand soums plus 30 thousand soums per day. The total is 200 thousand soums. For how many days was the item rented?', steps: ["Bir martalik to‘lov: 50. Har kun: $30d$.", '$50 + 30d = 200$.', '$30d = 150$, $d = 5$ kun.'] },
    ],
  },
  {
    id: 'kvadrat-tenglama', course: 'math-core', skill: 'M.ADV.NLEQ', title: 'Kvadrat tenglama: ildizlar va savol tili', position: 3, isFree: false, minutes: 45, prefix: 'QUA',
    goal: "Kvadrat tenglamani ko‘paytuvchilarga ajratib yechasiz va aynan so‘ralgan ildizni tanlaysiz.",
    prior: "Qavslarni ko‘paytirish va chiziqli tenglama.",
    terms: [['solution / root', 'yechim, ildiz'], ['distinct', 'har xil'], ['the square of', '... ning kvadrati'], ['constant', "o‘zgarmas son"], ['exactly one', 'aynan bitta']],
    explain: [
      "Kvadrat tenglama ko‘pincha ikki yechim beradi. Savol esa bittasini, yig‘indisini yoki ko‘paytmasini so‘raydi. Shuning uchun **savolni ikki marta o‘qing**.",
      { rule: "$x^2 + bx + c = 0$ uchun yig‘indisi $b$, ko‘paytmasi $c$ bo‘lgan ikki son $p$ va $q$ ni toping: $(x + p)(x + q) = 0$." },
      { tbl: { head: ["Savolda", "Ma’nosi", '$x^2 - 5x + 6 = 0$ uchun'], rows: [['the greater solution', 'katta ildiz', '$3$'], ['the sum of the solutions', "ildizlar yig‘indisi", '$5$'], ['the product of the solutions', "ildizlar ko‘paytmasi", '$6$'], ['how many distinct real solutions', 'nechta har xil yechim', '$2$']] } },
      { h: 'Nechta yechim bor?' },
      { ul: ['$b^2 - 4ac > 0$ — ikkita yechim.', '$b^2 - 4ac = 0$ — aynan bitta yechim (**exactly one**).', "$b^2 - 4ac < 0$ — haqiqiy yechim yo‘q (**no real solutions**)."] },
      "Uzunlik, vaqt yoki odamlar soni so‘ralsa, manfiy ildiz javob bo‘la olmaydi.",
    ],
    examples: [
      { ex: 'What is the greater solution to $x^2 - 2x - 24 = 0$?', steps: ["Yig‘indisi −2, ko‘paytmasi −24: 4 va −6.", '$(x + 4)(x - 6) = 0$.', 'Ildizlar −4 va 6. **Greater** — 6.'] },
      { ex: 'The product of two consecutive positive integers is 56. What is the smaller integer?', steps: ['**Consecutive** — ketma-ket: $n(n + 1) = 56$.', '$n^2 + n - 56 = 0$, $(n - 7)(n + 8) = 0$.', '**Positive** — musbat: $n = 7$.'] },
    ],
  },
  {
    id: 'togri-uchburchak', course: 'math-core', skill: 'M.GEO.TRI', title: "To‘g‘ri burchakli uchburchak va trigonometriya", position: 4, isFree: false, minutes: 45, prefix: 'TRI',
    goal: "Pifagor teoremasi va sinus, kosinus, tangensni inglizcha shartdan tanib qo‘llaysiz.",
    prior: "Kvadrat ildiz va proporsiya.",
    terms: [['leg', 'katet'], ['hypotenuse', 'gipotenuza'], ['opposite', 'qarshisidagi'], ['adjacent', 'yopishgan'], ['similar', "o‘xshash"]],
    explain: [
      "Avval bitta savolga javob bering: **gipotenuza qaysi?** U har doim to‘g‘ri burchak qarshisida va eng uzun tomon.",
      { fig: { kind: 'triangle', a: 'opposite', b: 'adjacent', c: 'hypotenuse' } },
      { rule: "Gipotenuza topilsa — qo‘shamiz: $c^2 = a^2 + b^2$. Katet topilsa — ayiramiz: $a^2 = c^2 - b^2$." },
      { tbl: { head: ['Nisbat', 'Formula', 'Eslab qolish'], rows: [['sin', 'opposite / hypotenuse', 'SOH'], ['cos', 'adjacent / hypotenuse', 'CAH'], ['tan', 'opposite / adjacent', 'TOA']] } },
      { ul: ['Tez-tez uchraydi: 3-4-5, 5-12-13, 8-15-17, 7-24-25 va ularning karralari.', '30-60-90: $x, x\\sqrt{3}, 2x$. 45-45-90: $s, s, s\\sqrt{2}$.', "Ikki o‘tkir burchak uchun $\\sin A = \\cos B$, chunki $A + B = 90^\\circ$."] },
      "**Similar** uchburchaklarda burchaklar teng, mos tomonlar bir xil nisbatda. Mos tomonlarni harflar tartibidan toping: $ABC$ va $DEF$ da $AB$ ga $DE$ mos.",
    ],
    examples: [
      { ex: 'In a right triangle, the legs have lengths 12 and 16. What is the length of the hypotenuse?', steps: ['Bu 3-4-5 ning 4 karrasi: 12, 16, 20.', 'Tekshiruv: $144 + 256 = 400 = 20^2$.'] },
      { ex: 'In right triangle $PQR$ with right angle $Q$, $\\cos P = \\frac{5}{13}$ and $PR = 26$. What is the length of $PQ$?', steps: ["$Q$ to‘g‘ri burchak, demak $PR$ — gipotenuza.", '$\\cos P = \\frac{PQ}{PR} = \\frac{5}{13}$.', '$PQ = 26 \\cdot \\frac{5}{13} = 10$.'] },
    ],
  },
  {
    id: 'transitions', course: 'rw-core', skill: 'R.EXP.TRANS', title: "Mantiqiy o‘tish: However, Therefore, For example", position: 1, isFree: true, minutes: 35, prefix: 'TR',
    goal: "Ikki gap orasidagi munosabatni aniqlab, unga mos o‘tish so‘zini tanlaysiz.",
    prior: "Gapning egasi va kesimini topish.",
    terms: [['however', 'biroq'], ['therefore', 'shuning uchun'], ['for example', 'masalan'], ['moreover', 'bundan tashqari'], ['similarly', 'xuddi shunday']],
    explain: [
      "Bu savollarda variantlarga qarashdan oldin **munosabatni o‘z so‘zingiz bilan ayting**. Avval variantlarni o‘qisangiz, tanish so‘z sizni aldaydi.",
      { ul: ["1-qadam. Variantlarni yoping.", "2-qadam. Bo‘sh joydan oldingi va keyingi gapni o‘qing.", "3-qadam. Munosabatni o‘zbekcha bir so‘z bilan ayting: zid, natija, misol, qo‘shimcha, ketma-ket.", "4-qadam. Endi variantlarni oching."] },
      { tbl: { head: ['Munosabat', "So‘zlar", 'Sinash savoli'], rows: [['Zidlik', 'however, by contrast, still, instead', '"lekin" mos keladimi?'], ['Natija', 'therefore, as a result, thus, consequently', '"shuning uchun" mos keladimi?'], ['Misol', 'for example, for instance', 'umumiydan aniqqa o‘tildimi?'], ["Qo‘shimcha", 'moreover, in addition, furthermore', 'yana bir shunday fikrmi?'], ["O‘xshashlik", 'similarly, likewise', 'ikki narsa bir xilmi?'], ['Tartib', 'next, then, finally', 'bosqichlar bormi?']] } },
      { rule: "Eng yaqin oldingi gapga qarang. Matnning birinchi gapi bilan zidlik bo‘lsa ham, bo‘sh joy oldidagi gap bilan munosabat hal qiladi." },
      "Ikki variant bir xil ma’noli bo‘lsa (masalan, therefore va thus), ikkalasi ham to‘g‘ri bo‘la olmaydi. Demak ikkalasi ham noto‘g‘ri bo‘lishi ehtimoli katta.",
    ],
    examples: [
      { ex: 'The road was closed for repairs. ______ drivers had to use the longer route.', steps: ["Yo‘l yopildi → haydovchilar uzoq yo‘ldan yurdi.", "Munosabat: natija. \"Shuning uchun\" mos.", 'Javob: **As a result,**'] },
      { ex: 'The first version of the app was slow. ______ the new version opens in less than a second.', steps: ['Sekin ↔ bir soniyadan tez.', 'Munosabat: zidlik.', 'Javob: **By contrast,**'] },
    ],
  },
  {
    id: 'gap-chegaralari', course: 'rw-core', skill: 'R.SEC.BOUND', title: 'Gap chegaralari: nuqta, vergul, nuqtali vergul', position: 2, isFree: false, minutes: 40, prefix: 'BD',
    goal: "To‘liq gapni tobe qismdan ajratib, orasiga to‘g‘ri belgini qo‘yasiz.",
    prior: "Ega va kesimni topish.",
    terms: [['independent clause', "to‘liq (mustaqil) gap"], ['dependent clause', 'tobe gap'], ['semicolon', 'nuqtali vergul'], ['comma splice', "ikki to‘liq gapni yolg‘iz vergul bilan ulash xatosi"], ['run-on', "gaplarning belgisiz qo‘shilib ketishi"]],
    explain: [
      "Tinish belgisini \"pauza\"ga qarab tanlamang. Bo‘sh joyning **ikki tomonini tekshiring**: u yerda to‘liq gap bormi?",
      { rule: "To‘liq gap = ega + shaxsli kesim + tugallangan fikr. Boshida because, when, although, after, if tursa — u tobe gap." },
      { tbl: { head: ['Chap', "O‘ng", "To‘g‘ri belgi"], rows: [["to‘liq", "to‘liq", '. yoki ; yoki , + and/but/so'], ['tobe', "to‘liq", ','], ["to‘liq", "ro‘yxat yoki izoh", ':'], ["to‘liq", "ajralmas aniqlovchi", 'belgi kerak emas']] } },
      { h: 'However bog‘lovchi emas' },
      "**But** ikki gapni vergul bilan ulaydi. **However, nevertheless, therefore** esa ulay olmaydi: oldida nuqta yoki nuqtali vergul, keyin vergul kerak.",
      { ul: ["To‘g‘ri: It was late**, but** we continued.", "To‘g‘ri: It was late**; however,** we continued.", "Xato: It was late, however, we continued."] },
      { h: 'Izohning ikki eshigi' },
      "Gap o‘rtasidagi qo‘shimcha izoh vergul bilan ochilsa, vergul bilan yopiladi: My uncle**,** a retired pilot**,** wakes up early. Izohni olib tashlang — gap to‘liq qolishi kerak.",
    ],
    examples: [
      { ex: 'The shop closes at ______ the bakery stays open until midnight.  (A) six,  (B) six;  (C) six', steps: ["Chap: The shop closes at six — to‘liq.", "O‘ng: the bakery stays open — to‘liq.", "To‘liq + to‘liq: yolg‘iz vergul mumkin emas.", 'Javob: **B) six;**'] },
      { ex: 'When the lights went ______ everyone stopped talking.  (A) out,  (B) out;  (C) out.', steps: ['Chap: "When..." — tobe qism.', "O‘ng: everyone stopped talking — to‘liq.", 'Tobe + to‘liq: vergul. Javob: **A) out,**'] },
    ],
  },
];
