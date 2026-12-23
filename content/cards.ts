// Aqlli lug‘at kartalari. Asosiy 54 ibora phrases.ts dan olinadi (kitob bilan bitta manba), bu yerda qo‘shimcha maydonlar.
import { PHRASES } from './phrases';
export type CardDef = { id: string; term: string; uz: string; sense: string; formula: string; say: string; exampleEn: string; exampleUz: string; solution: string; mistake: string; topic: string; lessonId?: string; synonyms: string[]; opposites: string[] };
// ibora: [misol tarjimasi, tipik xato, o‘zbekcha sinonimlar, qarama-qarshi ma’noli iboralar]
const X: Record<string, [string, string, string[]?, string[]?]> = {
  'at least': ["Jamoaga kamida 4 o‘yinchi kerak.", "\"least\" so‘zini ko‘rib $\\le$ yozish. 4 ning o‘zi ham kiradi.", ['eng kamida', 'hech bo‘lmaganda'], ['at most']],
  'at most': ["Ko‘pi bilan 7 ta kitob tanlash mumkin.", "\"most\" so‘zini ko‘rib $\\ge$ yozish.", ['ko‘pi bilan', 'eng ko‘pi bilan'], ['at least']],
  'less than (taqqoslash)': ['$x$ soni 5 dan kichik.', "5 ni ham javobga qo‘shish.", ['dan kichik', 'dan kam'], ['greater than']],
  'greater than': ['$x$ soni 5 dan katta.', "Chegaraning o‘zini qo‘shib yuborish.", ['dan katta', "dan ko‘p"], ['less than (taqqoslash)']],
  'no more than': ["Sumka 10 kg dan og‘ir emas.", "\"more\" so‘ziga qarab $>$ yozish. Bu $\\le$.", ["ko‘pi bilan"], ['no less than']],
  'no less than': ['Ball 10 dan kam emas.', "\"less\" so‘ziga qarab $<$ yozish. Bu $\\ge$.", ['kamida'], ['no more than']],
  'minimum of': ["Kamida 18 o‘quvchi ro‘yxatdan o‘tishi kerak.", '$n > 18$ yozib, 18 ni tashlab ketish.', ['kamida'], ['maximum of']],
  'maximum of': ["Avtobusga ko‘pi bilan 30 kishi sig‘adi.", '$n < 30$ yozib, 30 ni tashlab ketish.', ["ko‘pi bilan"], ['minimum of']],
  exceeds: ['Narx 100 dollardan oshadi.', "Teng holatni ham qo‘shish: 100 \"exceeds 100\" emas.", ['oshib ketadi', 'dan katta']],
  'between ... and ..., inclusive': ["$x$ 2 va 9 orasida, chegaralar bilan.", "\"inclusive\" ni e’tiborsiz qoldirib, qat’iy tengsizlik yozish.", ['oraliqda, chegaralari bilan']],
  'sum of': ["$a$ va 6 ning yig‘indisi 10.", "\"twice the sum\" da qavs qo‘ymaslik.", ["yig‘indisi"], ['difference between']],
  'more than': ["$x$ dan 5 ta ko‘p son 12.", "\"5 more than x\" ($x+5$) bilan \"5 is more than x\" ($5 > x$) ni adashtirish.", ["dan ko‘p"], ['less than (ayirish)']],
  'less than (ayirish)': ['$x$ dan 3 ta kam son 8.', "Tartibni saqlab $3 - x$ yozish. To‘g‘risi $x - 3$.", ['dan kam'], ['more than']],
  'difference between': ['15 va $b$ ning ayirmasi 9.', 'Ayirish tartibini almashtirish.', ['ayirmasi', 'farqi'], ['sum of']],
  'fewer than': ['Alida 10 tadan 4 ta kam ruchka bor.', '$4 - 10$ yozish.', ['dan kam'], []],
  total: ["2, 5 va $c$ ning jami 11.", "Bitta qo‘shiluvchini unutish.", ['jami', "yig‘indi"]],
  combined: ["Ularning yoshi birgalikda 40, birining yoshi 18.", "Birgalikdagi qiymatni bittaniki deb o‘ylash.", ['birga', 'jami']],
  remaining: ["50 betdan 32 tasi o‘qilgan. Nechtasi qoldi?", "Qolgan o‘rniga bajarilgan qismni yozish.", ['qolgani', 'qoldiq']],
  'product of': ["$x$ va 4 ning ko‘paytmasi 28.", "Qo‘shib yuborish: product — ko‘paytma.", ["ko‘paytmasi"], ['quotient of', 'sum of']],
  twice: ['$x$ ning ikki baravari 18.', '$x^2$ yozish. Twice — $2x$.', ['ikki baravar', 'ikki karra'], ['half of']],
  'three times as many as': ["Mushuklar itlardan uch marta ko‘p. Itlar 5 ta.", 'Qaysi biri kattaligini almashtirish.', ["uch baravar ko‘p"]],
  'half of': ['$x$ ning yarmi 13.', "Ikkiga ko‘paytirish.", ['yarmisi'], ['twice']],
  'quotient of': ["36 va $b$ ning bo‘linmasi 9.", "Bo‘linuvchi va bo‘luvchini almashtirish.", ["bo‘linmasi"], ['product of']],
  per: ['Mashina $t$ soat davomida soatiga 60 km yuradi.', "Bo‘lish yoki ko‘paytirishni birliksiz tanlash.", ['har bir', 'har biriga']],
  each: ['$n$ ta chipta har biri 5 dollardan.', "5 ni jami narx deb olish.", ['har bir']],
  'ratio of a to b': ["O‘g‘il bolalarning qizlarga nisbati 2 ga 3. Qizlar 12 ta.", 'Nisbat tartibini almashtirish.', ['nisbat']],
  'proportional to': ['$y$ $x$ ga proporsional; $x = 2$ da $y = 10$.', "$y = x + k$ yozish. Bu $y = kx$.", ["to‘g‘ri proporsional"]],
  'at this rate': ['6 bet 2 daqiqa oladi. Shu tezlikda 5 daqiqada necha bet?', "Birlik miqdorni topmasdan ko‘paytirish.", ['shu sur’atda']],
  'decreased by': ['80 soni 20 ga kamaydi.', '20 ni yangi qiymat deb olish.', ['ga kamaydi'], ['increased by', 'decreased to']],
  'decreased to': ["80 soni 20 gacha kamaydi. O‘zgarish qancha?", '80 dan 20 ni ayirib, 60 ni yangi qiymat deb olish.', ['gacha kamaydi'], ['decreased by']],
  'increased by': ['40 soni 15 ga oshdi.', '15 ni yangi qiymat deb olish.', ['ga oshdi', "ga ko‘paydi"], ['decreased by']],
  'increased from a to b': ['Narx 40 dan 50 ga oshdi. Necha foiz?', "O‘zgarishni yangi qiymatga bo‘lish: 10/50.", ["dan ga ko‘paydi"]],
  'percent of': ['90 ning 30 foizi', "Foizni 100 ga bo‘lmaslik: $30 \\cdot 90$.", ['foizi']],
  'x% greater than': ["50 dan 20% ko‘p son qaysi?", '20 ni qo‘shib 70 yozish.', ["foiz ko‘p"]],
  'original value': ["10% kamaygandan keyin qiymat 45. Boshlang‘ich qiymat qancha?", '45 ga 10% qo‘shish: 49.5.', ['asl qiymat', 'dastlabki qiymat']],
  doubled: ['Aholi ikki baravar oshib, 900 ga yetdi. Oldin qancha edi?', '2 ga ko‘paytirish: 1800.', ['ikki baravar oshdi']],
  'in terms of x': ["$y - 2x = 5$ bo‘lsa, $y$ ni $x$ orqali ifodalang.", '$x$ ni topishga urinish.', ['x orqali']],
  slope: ["$y = -3x + 1$ ning og‘masi nechaga teng?", "Ozod hadni (1) og‘ma deb olish.", ["og‘ma", 'burchak koeffitsienti']],
  'y-intercept': ["$y = 4x + 7$ $y$ o‘qini qayerda kesadi?", '$y = 0$ qo‘yish. To‘g‘risi $x = 0$.', ["y o‘qi bilan kesishish nuqtasi"], ['x-intercept']],
  'x-intercept': ["$y = 2x - 8$ $x$ o‘qini qayerda kesadi?", '$x = 0$ qo‘yish. To‘g‘risi $y = 0$.', ["x o‘qi bilan kesishish nuqtasi"], ['y-intercept']],
  'is a function of': ["$C$ narx har biri 6 dollarlik $n$ buyumga bog‘liq.", "Qaysi o‘zgaruvchi qaysinisiga bog‘liqligini almashtirish.", ["funksiyasi"]],
  'satisfies the equation': ["$x = 2$ $3x = 6$ tenglamani qanoatlantiradimi?", "Qiymatni bir tomonga qo‘yib, ikkinchisini tekshirmaslik.", ['tenglamaning yechimi']],
  'no solution': ["$x + 1 = x + 6$ nechta yechimga ega?", "$x = 0$ bilan adashtirish.", ['yechimi yo‘q'], ['infinitely many solutions']],
  'infinitely many solutions': ['$2x + 2 = 2(x + 1)$ nechta yechimga ega?', "Yechim yo‘q deb o‘ylash.", ['cheksiz yechim'], ['no solution']],
  'initial amount': ["$A = 200 - 5t$. Boshlang‘ich miqdor qancha?", "$t$ oldidagi sonni olish.", ['dastlabki miqdor']],
  'mean / average': ["4, 6 va 11 ning o‘rtacha arifmetigi qancha?", "O‘rtadagi sonni olish (bu median).", ["o‘rtacha", "o‘rtacha qiymat"], ['median']],
  median: ['9, 2 va 5 ning medianasi qancha?', 'Avval tartiblamaslik.', ['mediana', "o‘rtadagi son"], ['mean / average']],
  range: ["3, 8 va 15 ning o‘zgarish oralig‘i qancha?", 'Eng katta sonning o‘zini yozish.', ["o‘zgarish oralig‘i"]],
  'selected at random': ["5 qizil va 15 ko‘k shardan bittasi tasodifiy olinadi. Qizil chiqish ehtimoli?", "5 ni 15 ga bo‘lish. Maxrajda jami 20.", ['tavakkaliga tanlangan']],
  'consecutive integers': ["Ikki ketma-ket butun son yig‘indisi 31.", '$n$ va $2n$ deb olish.', ['ketma-ket sonlar']],
  perimeter: ["3 ga 8 to‘g‘ri to‘rtburchak perimetri qancha?", 'Yuzani hisoblash: 24.', ['perimetri']],
  perpendicular: ["Og‘masi 2 bo‘lgan chiziqqa perpendikulyar og‘ma qancha?", 'Faqat ishorani yoki faqat kasrni almashtirish.', ['perpendikulyar', 'tik'], ['parallel']],
  parallel: ["Og‘masi 2 bo‘lgan chiziqqa parallel og‘ma qancha?", "Ustma-ust chiziqlarni ham parallel deb olish.", ['yonma-yon', 'parallel chiziq'], ['perpendicular']],
  'radius / diameter': ["Diametr 14. Radius qancha?", 'Diametrni radius o‘rniga formulaga qo‘yish.', ['radius va diametr']],
};
const LESSON: Record<string, string> = { "Foiz va o‘zgarish": 'foiz-asl-narx', "Qo‘shish va ayirish": 'chiziqli-tenglama' };
export const slug = (t: string) => t.toLowerCase().replace(/%/g, ' foiz').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const base: CardDef[] = PHRASES.flatMap((g) => g.items.map(([en, uz, math, ex, ans]) => {
  const x = X[en];
  if (!x) throw new Error(`Karta ma’lumoti yo‘q: ${en}`);
  const term = en.replace(/ \((taqqoslash|ayirish)\)$/, '');
  return { id: slug(en), term, uz, sense: / \(/.test(en) ? /\((.*)\)/.exec(en)![1] : g.group, formula: math, say: term.replace(' / ', ' or ').replace(/\.\.\./g, ''), exampleEn: ex, exampleUz: x[0], solution: ans, mistake: x[1], topic: g.group, lessonId: LESSON[g.group], synonyms: x[2] ?? [], opposites: (x[3] ?? []).map(slug) };
}));
const c = (term: string, uz: string, topic: string, formula: string, exampleEn: string, exampleUz: string, solution: string, mistake: string, synonyms: string[] = [], opposites: string[] = [], lessonId?: string): CardDef => ({ id: slug(term), term, uz, sense: topic, formula, say: term, exampleEn, exampleUz, solution, mistake, topic, lessonId, synonyms, opposites });
export const CARDS: CardDef[] = [
  ...base,
  c('less than twice', '... ning ikki baravaridan ... ta kam', "Qo‘shish va ayirish", '$2x - 5$', '5 less than twice $x$ is 17.', '$x$ ning ikki baravaridan 5 ta kam son 17.', '$2x - 5 = 17$, $x = 11$', '$5 - 2x$ yozish: ayirish tartibi teskari.', ['ikki baravaridan kam'], [], 'chiziqli-tenglama'),
  c('decreased by 20%', '20 foizga kamaydi', "Foiz va o‘zgarish", '$0.8x$', 'A price of 50 decreased by 20%.', '50 lik narx 20 foizga kamaydi.', '$0.8 \\cdot 50 = 40$', '$0.2x$ yozish: bu 20 foizigacha kamaydi degani.', ['20% ga kamaydi'], ['decreased-to-20-foiz-of-its-original-value'], 'foiz-asl-narx'),
  c('decreased to 20% of its original value', 'dastlabki qiymatining 20 foizigacha kamaydi', "Foiz va o‘zgarish", '$0.2x$', 'A value of 50 decreased to 20% of its original value.', '50 lik qiymat dastlabkisining 20 foizigacha kamaydi.', '$0.2 \\cdot 50 = 10$', '$0.8x$ yozish: bu 20 foizga kamaydi degani.', ['20 foizigacha tushdi'], ['decreased-by-20-foiz'], 'foiz-asl-narx'),
  c('the square of', '... ning kvadrati', 'Kvadrat tenglama', '$x^2$', 'The square of a positive number is 49.', 'Musbat sonning kvadrati 49.', '$x = 7$', '$2x$ yozish.', ['kvadrati', 'ikkinchi darajasi'], [], 'kvadrat-tenglama'),
  c('roots', 'ildizlar (tenglama yechimlari)', 'Kvadrat tenglama', '$f(x) = 0$', 'What are the roots of $x^2 - 9 = 0$?', '$x^2 - 9 = 0$ tenglamaning ildizlari qaysi?', '$3$ and $-3$', 'Faqat musbat ildizni yozish.', ['yechimlar', 'ildizlari'], [], 'kvadrat-tenglama'),
  c('vertex', 'parabola uchi', 'Kvadrat tenglama', '$(h, k)$', 'What is the vertex of $y = (x - 2)^2 + 5$?', '$y = (x - 2)^2 + 5$ parabolaning uchi qayerda?', '$(2, 5)$', '$h$ ning ishorasini almashtirish: $(-2, 5)$.', ['uchi', 'cho‘qqi'], [], 'kvadrat-tenglama'),
  c('hypotenuse', 'gipotenuza', "To‘g‘ri burchakli uchburchak", '$c$', 'A right triangle has legs 3 and 4. What is the hypotenuse?', "To‘g‘ri burchakli uchburchakning katetlari 3 va 4. Gipotenuza qancha?", '$\\sqrt{9 + 16} = 5$', "Katetni gipotenuza deb olish. Gipotenuza to‘g‘ri burchak qarshisida.", ['gipotenuzasi'], ['leg'], 'togri-uchburchak'),
  c('leg', 'katet', "To‘g‘ri burchakli uchburchak", '$a, b$', 'One leg is 6 and the hypotenuse is 10. What is the other leg?', 'Bir katet 6, gipotenuza 10. Ikkinchi katet qancha?', '$\\sqrt{100 - 36} = 8$', "Kvadratlarni qo‘shish. Katet topilganda ayiramiz.", ['kateti'], ['hypotenuse'], 'togri-uchburchak'),
];
