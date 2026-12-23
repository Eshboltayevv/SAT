import type { Block, Handbook } from './blocks';
import { PHRASES } from './phrases';

const phraseChapters = PHRASES.map((g) => ({
  title: g.group,
  blocks: [
    g.intro,
    ...(g.figs ?? []).map((fig): Block => ({ fig })),
    { tbl: { head: ['Ibora', "Ma’nosi", 'Yozuv'], rows: g.items.map((p) => [`**${p[0]}**`, p[1], p[2]]) } },
    'Har gapni matematik yozuvga aylantiring. Savol bo‘lsa, javobini ham toping.',
    { q: g.items.map((p): [string, string] => [p[3], p[4]]) },
  ] as Block[],
}));

export const HANDBOOKS: Handbook[] = [
  {
    id: 'iboralar', title: 'Inglizcha matematik iboralar', subtitle: "SAT Math shartini tushunish uchun iboralar, chizmalar va mashqlar", version: '0.1', sample: false,
    chapters: [
      { title: "Qo‘llanmadan qanday foydalaniladi", blocks: [
        "Masalani yecha olasiz, lekin sharti chalkashtiradimi? Bu qo‘llanma aynan shu to‘siq uchun. Har bo‘limda iboralar jadvali va ularning har biriga bittadan qisqa mashq bor.",
        { ul: ["Jadvalning o‘zbekcha ustunini yoping va iborani o‘zingiz tarjima qiling.", "Mashqdagi inglizcha gapni avval matematik yozuvga aylantiring, keyin yeching.", "Javoblar qo‘llanma oxirida. Xato qilgan iborangizni belgilang va ertaga qayta ko‘ring."] },
        { rule: "Har shartda uch narsani toping: nima berilgan, nima so‘ralgan, qaysi so‘z amalni bildiradi." },
      ] },
      ...phraseChapters,
    ],
  },
  {
    id: 'math-asoslari', title: 'SAT Math asoslari', subtitle: 'Kasr, ishora, foiz, nisbat va chiziqli tenglama', version: '0.1', sample: true,
    chapters: [
      { title: 'Manfiy sonlar va amallar tartibi', blocks: [
        "Ishora xatosi murakkab masalada ham butun yechimni buzadi. Shuning uchun undan boshlaymiz.",
        { rule: "Tartib: qavs → daraja → ko‘paytirish va bo‘lish (chapdan o‘ngga) → qo‘shish va ayirish (chapdan o‘ngga)." },
        { tbl: { head: ['Amal', 'Natija', 'Izoh'], rows: [['$-3 + 8$', '$5$', "son o‘qida 8 qadam o‘ngga"], ['$-3 - 8$', '$-11$', 'yana chapga'], ['$5 - (-2)$', '$7$', "manfiyni ayirish = qo‘shish"], ['$(-4) \\cdot (-3)$', '$12$', 'bir xil ishora: musbat'], ['$(-4) \\cdot 3$', '$-12$', 'har xil ishora: manfiy'], ['$-4^2$', '$-16$', 'daraja faqat 4 ga tegishli'], ['$(-4)^2$', '$16$', 'qavs ishorani ham oladi']] } },
        { ex: 'What is the value of $6 - 2(3 - 7)$?', steps: ['Qavs: $3 - 7 = -4$.', "Ko‘paytirish: $-2 \\cdot (-4) = +8$.", '$6 + 8 = 14$.'] },
        { q: [['$-9 + 4 \\cdot 3$', '$3$'], ['$10 - (-6)$', '$16$'], ['$(-2)^3 + 5$', '$-3$'], ['$\\frac{-18}{-3} - 7$', '$-1$'], ['$3(2 - 5) + 4$', '$-5$']] },
      ] },
      { title: 'Kasrlar', blocks: [
        "Kasr — bo‘lish amali. $\\frac{3}{4}$ bu $3 \\div 4 = 0.75$.",
        { fig: { kind: 'tape', parts: [{ label: '1/4', value: 1, tone: 'on' }, { label: '1/4', value: 1, tone: 'on' }, { label: '1/4', value: 1, tone: 'on' }, { label: '', value: 1, tone: 'off' }], caption: "Uchta chorak: $\\frac{3}{4}$" } },
        { ul: ["Qo‘shish va ayirish: avval umumiy maxraj. $\\frac{1}{3} + \\frac{1}{4} = \\frac{4}{12} + \\frac{3}{12} = \\frac{7}{12}$.", "Ko‘paytirish: surat suratga, maxraj maxrajga. $\\frac{2}{5} \\cdot \\frac{3}{4} = \\frac{6}{20} = \\frac{3}{10}$.", "Bo‘lish: ikkinchi kasrni ag‘darib ko‘paytiramiz. $\\frac{2}{3} \\div \\frac{4}{5} = \\frac{2}{3} \\cdot \\frac{5}{4} = \\frac{5}{6}$."] },
        { ex: 'If $\\frac{3}{5}$ of a number is 24, what is the number?', steps: ['$\\frac{3}{5}x = 24$.', "Teskari kasrga ko‘paytiramiz: $x = 24 \\cdot \\frac{5}{3} = 40$.", 'Tekshiruv: $\\frac{3}{5} \\cdot 40 = 24$.'] },
        { q: [['$\\frac{1}{2} + \\frac{2}{5}$', '$\\frac{9}{10}$'], ['$\\frac{5}{6} - \\frac{1}{4}$', '$\\frac{7}{12}$'], ['$\\frac{3}{8} \\cdot \\frac{4}{9}$', '$\\frac{1}{6}$'], ['$\\frac{3}{4} \\div \\frac{9}{8}$', '$\\frac{2}{3}$'], ['If $\\frac{2}{7}$ of a number is 10, what is the number?', '$35$']] },
      ] },
      { title: 'Foiz', blocks: [
        "Foiz — yuzdan bir ulush. $35\\% = \\frac{35}{100} = 0.35$.",
        { fig: { kind: 'tape', parts: [{ label: '80%', value: 80, tone: 'on' }, { label: '20% off', value: 20, tone: 'off' }], caption: '20% chegirmadan keyin asl narxning 80 foizi qoladi' } },
        { tbl: { head: ['Savol', 'Tenglama'], rows: [['30% of 90 nechta?', '$0.3 \\cdot 90 = 27$'], ['27 soni 90 ning necha foizi?', '$\\frac{27}{90} = 30\\%$'], ['30 foizi 27 bo‘lgan son qaysi?', '$0.3x = 27$, $x = 90$']] } },
        { ex: 'After a 20% increase, a fee is 60 dollars. What was the original fee?', steps: ['120% bo‘ldi: $1.2x = 60$.', '$x = 50$.', "60 dan 20% ayirish (48) — xato yo‘l: foiz eski to‘lovdan olingan."] },
        { q: [['What is 15% of 60?', '$9$'], ['18 is what percent of 72?', '$25\\%$'], ['40% of a number is 14. What is the number?', '$35$'], ['After a 10% discount the price is 63. What was the original price?', '$70$'], ['A value rises from 50 to 65. What is the percent increase?', '$30\\%$']] },
      ] },
      { title: 'Nisbat, tezlik va birliklar', blocks: [
        "Nisbat masalasida birliklarni yozib boring. Birliklar to‘g‘ri qisqarsa, amal ham to‘g‘ri tanlangan.",
        { rule: "Tezlik = miqdor / vaqt. Proporsiya: $\\frac{a}{b} = \\frac{c}{d}$ bo‘lsa, $ad = bc$." },
        { ex: 'A pump fills 150 liters in 6 minutes. At this rate, how many minutes does it take to fill 400 liters?', steps: ['Bir daqiqada $150 \\div 6 = 25$ litr.', '$400 \\div 25 = 16$ daqiqa.'] },
        { ex: 'A bicycle travels at 18 kilometers per hour. What is its speed in meters per second?', steps: ['$18$ km $= 18\\,000$ m, 1 soat $= 3600$ s.', '$18\\,000 \\div 3600 = 5$ m/s.'] },
        { q: [['8 notebooks cost 20 dollars. How much do 14 notebooks cost?', '$35$ dollars'], ['The ratio of red to blue is 3 to 5. There are 40 blue balls. How many are red?', '$24$'], ['A car uses 7 liters per 100 km. How many liters for 250 km?', '$17.5$'], ['Convert 2.5 hours to minutes.', '$150$'], ['Convert 72 km/h to m/s.', '$20$']] },
      ] },
      { title: 'Chiziqli tenglama', blocks: [
        "Tenglamaning ikki tomoni teng. Bir tomonda bajargan amalni ikkinchi tomonda ham bajaring.",
        { rule: "Qavs → $x$ lar bir tomonga → sonlar ikkinchi tomonga → koeffitsientga bo‘lish → tekshirish." },
        { ex: 'If $5(x - 2) = 3x + 8$, what is the value of $x$?', steps: ['$5x - 10 = 3x + 8$.', '$2x = 18$.', '$x = 9$. Tekshiruv: $5 \\cdot 7 = 35$ va $27 + 8 = 35$.'] },
        { q: [['$4x - 7 = 21$', '$x = 7$'], ['$9 - 2x = 1$', '$x = 4$'], ['$3(x + 4) = 27$', '$x = 5$'], ['$6x + 5 = 2x - 11$', '$x = -4$'], ['$\\frac{x}{3} - 2 = 4$', '$x = 18$']] },
      ] },
    ],
  },
  {
    id: 'oqish-grammatika', title: "SAT uchun inglizcha o‘qish va grammatika", subtitle: "Ega va kesimdan asosiy fikrgacha", version: '0.1', sample: true,
    chapters: [
      { title: 'Gapning skeleti: ega va kesim', blocks: [
        "Uzun gapda adashmaslik uchun avval skeletini toping: **kim yoki nima** (ega) va **nima qiladi** (kesim). Qolgan so‘zlar tafsilot.",
        { ex: 'The box of old letters from my grandparents is on the shelf.', steps: ['Predlogli qismlarni qavsga oling: (of old letters) (from my grandparents) (on the shelf).', 'Qoldi: The box ... is.', 'Ega — box (birlik), shuning uchun **is**, are emas.'] },
        { rule: "Ega **of, in, from, with** dan keyin turgan otga teng emas." },
        { tbl: { head: ['Ega', 'Kesim'], rows: [['each, every, everyone, neither', 'birlik: has, is, goes'], ['A and B', "ko‘plik: have, are, go"], ['the number of ...', 'birlik'], ['a number of ...', "ko‘plik"]] } },
        { q: [['The list of names (is / are) on the door.', 'is — ega: list'], ['Each of the rooms (has / have) a window.', 'has — ega: each'], ['The teacher and her students (was / were) late.', 'were — ikki ega'], ['The colors in this painting (looks / look) bright.', 'look — ega: colors'], ['The number of visitors (has / have) grown.', 'has — ega: the number']] },
      ] },
      { title: 'Gap chegaralari', blocks: [
        "To‘liq gapda ega, shaxsli kesim va tugallangan fikr bor. Because, when, although, if, after so‘zlari gapni tobe qiladi.",
        { tbl: { head: ["Ikki tomon", "Nima qo‘yiladi", 'Misol'], rows: [["to‘liq + to‘liq", '. yoki ;', 'It rained; we stayed.'], ["to‘liq + to‘liq", ', + and / but / so', 'It rained, so we stayed.'], ["tobe + to‘liq", ',', 'When it rained, we stayed.'], ["to‘liq + ro‘yxat", ':', 'Bring two things: a pen and a map.']] } },
        { rule: "Ikki to‘liq gap orasida yolg‘iz vergul — comma splice, ya’ni xato." },
        { q: [['The train was late ___ we missed the show. (A: , B: , so)', 'B'], ['Although the test was long ___ nobody left early. (A: , B: ;)', 'A'], ['She speaks three languages ___ Uzbek, Russian, and Korean. (A: ; B: :)', 'B'], ['The soup was hot ___ however, we ate it quickly. (A: , B: ;)', 'B'], ['My aunt, a nurse ___ works at night. (A: , B: belgisiz)', 'A']] },
      ] },
      { title: "Mantiqiy o‘tishlar", blocks: [
        "Variantlarni yoping va ikki gap munosabatini o‘zbekcha ayting. Keyin shu ma’nodagi so‘zni tanlang.",
        { tbl: { head: ['Munosabat', "So‘zlar"], rows: [['Zidlik', 'however, by contrast, nevertheless, still, instead'], ['Natija', 'therefore, thus, as a result, consequently'], ['Misol', 'for example, for instance'], ["Qo‘shimcha", 'moreover, in addition, furthermore'], ["O‘xshashlik", 'similarly, likewise'], ['Ketma-ketlik', 'first, next, then, finally']] } },
        { ex: 'The lamp is cheap. ______ it breaks after a few weeks.', steps: ['Arzon (yaxshi) ↔ tez buziladi (yomon).', 'Zidlik. Javob: **However,**'] },
        { q: [['The bridge was closed. ___ we took a boat. (Therefore / Similarly)', 'Therefore — natija'], ['Some plants live for centuries. ___ one olive tree here is 600 years old. (For example / However)', 'For example — aniq misol'], ['The phone is light. ___ its battery lasts two days. (Moreover / Instead)', "Moreover — yana bir afzallik"], ['He expected rain. ___ the day was sunny. (Instead / Likewise)', 'Instead — kutilganiga zid']] },
      ] },
      { title: "So‘zning kontekstdagi ma’nosi", blocks: [
        "Notanish so‘z uchrasa, lug‘atga emas, gapning qolgan qismiga qarang. Matn deyarli har doim ishora beradi.",
        { ul: ["Bo‘sh joyni o‘zingizning oddiy so‘zingiz bilan to‘ldiring.", "Ijobiymi yoki salbiymi — belgini aniqlang.", "Variantlardan o‘z so‘zingizga eng yaqinini tanlang."] },
        { ex: 'Unlike her talkative brother, Nigora was ______ and rarely spoke in class.', steps: ['Unlike — zidlik. Aka gapdon, demak u kam gapiradi.', "O‘z so‘zimiz: quiet.", 'Yaqin variant: **reserved** (kamgap, bosiq).'] },
        { q: [['The task was arduous; it took weeks of hard work. arduous = (easy / difficult)', 'difficult'], ['The evidence was scarce: only two letters survived. scarce = (rare / common)', 'rare'], ['The speech was concise, lasting under a minute. concise = (short and clear / boring)', 'short and clear'], ['Prices fluctuate, rising one day and falling the next. fluctuate = (change / stay the same)', 'change']] },
      ] },
      { title: 'Asosiy fikr va dalil', blocks: [
        "Asosiy fikr butun matnni qamraydi. Bitta tafsilotni takrorlagan yoki matnda yo‘q gapni qo‘shgan variant noto‘g‘ri.",
        { ex: 'Street markets are often seen as old-fashioned. Yet in one town, the weekly market brought more visitors to nearby shops than any advertisement had.', steps: ['Birinchi gap — keng tarqalgan fikr.', 'Yet — burilish. Asosiy fikr shundan keyin.', "Asosiy fikr: bozor yaqin do‘konlarga foyda keltirishi mumkin."] },
        { rule: "Variantdagi har bir so‘zni matndan ko‘rsata olsangizgina uni tanlang. always, never, only kabi keskin so‘zlarga ehtiyot bo‘ling." },
        { q: [["Matn: The seeds were stored for ten years, and most of them still grew. Xulosa: (A) All seeds can live forever. (B) Seeds can remain alive for years in storage.", 'B — A haddan tashqari umumlashtirish'], ["Matn: The team tried glass, wood, and plastic. Only the plastic model floated. Dalil qaysi da’voga mos: (A) Plastic was the best material for floating. (B) Plastic is the cheapest material.", "A — narx haqida ma’lumot yo‘q"]] },
      ] },
    ],
  },
];
