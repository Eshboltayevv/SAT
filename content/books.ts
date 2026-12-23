// Nashrlar: HTML, PDF, bob testi va izohlar shu bitta manbadan chiqadi.
import type { Block } from './blocks';
import { HANDBOOKS } from './handbooks';
import { GRAPH } from './graph';
import { MATH } from './questions-math';
import { MATH2 } from './questions-math2';
export type Chapter = { id: string; title: string; blocks: Block[]; skills: string[]; topics?: string[]; lesson?: string };
export type Book = { id: string; title: string; subtitle: string; edition: string; level: string; lang: string; planPages: number; sample: boolean; chapters: Chapter[]; planned: string[] };
const old = (id: string) => HANDBOOKS.find((h) => h.id === id)!;
const SK: Record<string, [string[], string?]> = { 'math-asoslari0': [['M.ALG.LIN1']], 'math-asoslari1': [['M.PSD.PCT']], 'math-asoslari2': [['M.PSD.PCT'], 'foiz-asl-narx'], 'math-asoslari3': [['M.PSD.PCT']], 'math-asoslari4': [['M.ALG.LIN1'], 'chiziqli-tenglama'], 'oqish-grammatika1': [['R.SEC.BOUND'], 'gap-chegaralari'], 'oqish-grammatika2': [['R.EXP.TRANS'], 'transitions'] };
const from = (id: string): Chapter[] => old(id).chapters.map((c, i) => ({ id: `b${i + 1}`, title: c.title, blocks: c.blocks, skills: SK[id + i]?.[0] ?? [], lesson: SK[id + i]?.[1], topics: id === 'iboralar' && i ? [c.title] : undefined }));
const mathLesson = [...MATH, ...MATH2].filter((q) => q.bank === 'LESSON' || q.bank === 'REVIEW');
const ans = (q: (typeof mathLesson)[number]) => (q.a ? `${q.a}) ${q.choices!['ABCD'.indexOf(q.a)][0]}` : q.values!.join(' / ')) + ` — ${q.uz}`;
const qText = (q: (typeof mathLesson)[number]) => q.stem + (q.choices ? '  ' + q.choices.map((c, i) => `(${'ABCD'[i]}) ${c[0]}`).join('  ') : '');
const thousand: [string, string, string[]][] = [['Algebra: chiziqli tenglama', 'LIN', ['M.ALG.LIN1']], ['Advanced Math: kvadrat tenglama', 'QUA', ['M.ADV.NLEQ']], ['Problem-Solving: foiz', 'PCT', ['M.PSD.PCT']], ["Geometry: to‘g‘ri burchakli uchburchak", 'TRI', ['M.GEO.TRI']]];
export const THOUSAND_COUNT = mathLesson.filter((q) => !q.fig).length;

export const BOOKS: Book[] = [
  { id: 'math-asoslari', title: 'SAT Math Zero to 800', subtitle: "Asoslardan vaqtli modulgacha. Hozir: tayanch qism", edition: '0.2', level: "Boshlang‘ich", lang: "O‘zbek + ingliz", planPages: 300, sample: true, planned: ['Funksiya va grafik', 'Sistema va tengsizlik', 'Kvadrat va eksponensial funksiya', 'Statistika va ehtimollik', 'Geometriya', 'Vaqtli modul strategiyasi'],
    chapters: [...from('math-asoslari'), { id: 'b6', title: 'Kvadrat tenglama', skills: ['M.ADV.NLEQ'], lesson: 'kvadrat-tenglama', blocks: [
      "Kvadrat tenglama ikki ildizli bo‘lishi mumkin. SAT ko‘pincha ildizning o‘zini emas, yig‘indisi yoki kattasini so‘raydi.",
      { rule: "$ax^2 + bx + c = 0$ uchun ildizlar yig‘indisi $-\\frac{b}{a}$, ko‘paytmasi $\\frac{c}{a}$." },
      { ex: 'What is the sum of the solutions to $3x^2 - 12x + 9 = 0$?', steps: ["Qisqa yo‘l: $-\\frac{b}{a} = \\frac{12}{3} = 4$.", 'Tekshiruv: $3(x - 1)(x - 3) = 0$, ildizlar 1 va 3, $1 + 3 = 4$.'] },
      { q: [['$x^2 - 9x + 20 = 0$: what is the greater solution?', '$5$'], ['$x^2 - 49 = 0$: what is the negative solution?', '$-7$'], ['$2x^2 + 8x - 10 = 0$: what is the product of the solutions?', '$-5$'], ['For what value of $c$ does $x^2 + 6x + c = 0$ have exactly one solution?', '$9$']] }] }] },
  { id: 'iboralar', title: 'SAT Mathematical Vocabulary', subtitle: 'Inglizcha matematik iboralar: 54 ibora, chizma va mashq', edition: '0.2', level: "Boshlang‘ich", lang: "O‘zbek + ingliz", planPages: 120, sample: false, planned: ['Statistika atamalari', "So‘rovnoma va tanlanma tili", 'Fan matnlaridagi miqdor iboralari'], chapters: from('iboralar') },
  { id: 'formulalar', title: 'SAT Math Formula Book', subtitle: "Formula, qo‘llanish sharti va misol", edition: '0.1', level: 'Barcha', lang: "O‘zbek + ingliz", planPages: 50, sample: true, planned: ['Statistika', 'Eksponensial model', 'Hajmlar'], chapters: [
    { id: 'b1', title: 'Algebra', skills: ['M.ALG.LIN1'], lesson: 'chiziqli-tenglama', blocks: ["Formulani yodlashdan oldin **qachon ishlashini** biling. Har qatorda shart ko‘rsatilgan.",
      { tbl: { head: ['Formula', "Qachon ishlatamiz", 'Misol'], rows: [['$m = \\frac{y_2 - y_1}{x_2 - x_1}$', "ikki nuqta berilgan, $x_1 \\ne x_2$", '$(1, 2), (3, 8)$: $m = 3$'], ['$y = mx + b$', "og‘ma va $y$-intercept ma’lum", '$y = 3x - 1$'], ['$y - y_1 = m(x - x_1)$', "og‘ma va bitta nuqta ma’lum", '$y - 2 = 3(x - 1)$'], ['$m_1 = m_2$', 'parallel chiziqlar', '$2$ va $2$'], ['$m_1 m_2 = -1$', "perpendikulyar, hech biri vertikal emas", '$2$ va $-\\frac{1}{2}$']] } },
      { rule: "Sistema: og‘malar har xil — bitta yechim. Og‘ma teng, ozod had har xil — yechim yo‘q. Ikkalasi teng — cheksiz ko‘p." },
      { q: [['What is the slope through $(2, 1)$ and $(6, 9)$?', '$2$'], ['A line has slope 4 and passes through $(0, -3)$. What is its equation?', '$y = 4x - 3$'], ['What slope is perpendicular to $\\frac{2}{3}$?', '$-\\frac{3}{2}$']] }] },
    { id: 'b2', title: 'Advanced Math', skills: ['M.ADV.NLEQ'], lesson: 'kvadrat-tenglama', blocks: [
      { tbl: { head: ['Formula', 'Qachon ishlatamiz', 'Misol'], rows: [['$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$', "ko‘paytuvchiga ajralmasa, $a \\ne 0$", '$x^2 - 2x - 1 = 0$: $1 \\pm \\sqrt{2}$'], ['$b^2 - 4ac$', "yechimlar soni so‘ralsa", '0 — aynan bitta'], ['$x = -\\frac{b}{2a}$', 'parabola uchi', '$x^2 - 6x$: $x = 3$'], ['$a^2 - b^2 = (a - b)(a + b)$', 'kvadratlar ayirmasi', '$x^2 - 25$'], ['$x^m \\cdot x^n = x^{m+n}$', 'asos bir xil', '$x^2 \\cdot x^3 = x^5$'], ['$x^{\\frac{m}{n}} = \\sqrt[n]{x^m}$', '$x > 0$', '$8^{\\frac{2}{3}} = 4$']] } },
      { q: [['What is the value of $27^{\\frac{2}{3}}$?', '$9$'], ['At what $x$ does $y = x^2 + 8x + 1$ reach its minimum?', '$-4$'], ['How many real solutions does $x^2 + x + 1 = 0$ have?', '$0$']] }] },
    { id: 'b3', title: 'Geometry and Trigonometry', skills: ['M.GEO.TRI'], lesson: 'togri-uchburchak', blocks: [
      { tbl: { head: ['Formula', 'Qachon ishlatamiz', 'Misol'], rows: [['$a^2 + b^2 = c^2$', "faqat to‘g‘ri burchakli uchburchak", '3, 4, 5'], ['$\\sin \\theta = \\frac{\\text{opp}}{\\text{hyp}}$', "to‘g‘ri burchakli uchburchak", '$\\frac{3}{5}$'], ['$(x - h)^2 + (y - k)^2 = r^2$', 'aylana tenglamasi', 'markaz $(h, k)$'], ['$s = \\frac{\\theta}{360} \\cdot 2\\pi r$', 'yoy uzunligi, $\\theta$ gradusda', '$90^\\circ$: chorak aylana'], ['$\\sin x = \\cos(90^\\circ - x)$', "to‘ldiruvchi burchaklar", '$\\sin 30^\\circ = \\cos 60^\\circ$']] } },
      { q: [['What is the center of $(x + 1)^2 + (y - 4)^2 = 9$?', '$(-1, 4)$'], ['The legs are 5 and 12. What is the hypotenuse?', '$13$'], ['If $\\sin 20^\\circ = \\cos x^\\circ$ and $0 < x < 90$, what is $x$?', '$70$']] }] }] },
  { id: 'grafik-masterklass', title: 'Grafik kalkulyator masterklassi', subtitle: "Grafik bilan bosqichma-bosqich mashq. Bu mustaqil qo‘llanma, Desmos mahsuloti emas", edition: '0.1', level: "O‘rta", lang: "O‘zbek + ingliz", planPages: 100, sample: true, planned: ['Slider va parametr', 'Jadval bilan ishlash', 'Tengsizliklar sohasi', '40 ta vaqtli masala'],
    chapters: GRAPH.map((g, i) => ({ id: `b${i + 1}`, title: g.title, skills: i === 5 ? ['M.ADV.NLEQ'] : i === 8 ? ['M.GEO.TRI'] : ['M.ALG.LIN1'], blocks: [{ h: 'Nimani kiritaman?' }, g.type.length ? g.type.join('   ;   ') : `Nuqtalar: ${g.points!.map((p) => `(${p.join(', ')})`).join(', ')}`, { h: "Grafikda nimani ko‘raman?" }, g.see, { h: 'Javobni qanday tekshiraman?' }, g.check, ...(g.compare ? [{ tbl: { head: ["An’anaviy", 'Qisqa', 'Grafik'], rows: [[g.compare.classic, g.compare.quick, g.compare.graph]] } } as Block] : []), { q: [[g.q, `$${g.a}$. ${g.why}`]] }] })) },
  { id: '1000-savol', title: 'SAT Math 1000 Questions', subtitle: `Hozir ${THOUSAND_COUNT} savol: 1000 talik kitob emas, namuna`, edition: '0.1', level: 'Barcha', lang: "Ingliz, yechim o‘zbekcha", planPages: 250, sample: true, planned: ['Qolgan 15 ta Math ko‘nikmasi'],
    chapters: thousand.map(([title, p, skills], i) => ({ id: `b${i + 1}`, title, skills, blocks: [{ q: mathLesson.filter((q) => q.id.startsWith(p + '-') && !q.fig).map((q): [string, string] => [qText(q), ans(q)]) }] })) },
  { id: 'tezkor-usullar', title: 'SAT Math Shortcuts', subtitle: 'Tezkor usul va uning cheklovi', edition: '0.1', level: "O‘rta", lang: "O‘zbek + ingliz", planPages: 80, sample: true, planned: ['Variantdan orqaga yechish', 'Son tanlash', 'Taxminiy hisob', 'Birlik tekshiruvi'], chapters: [
    { id: 'b1', title: 'Butun ifodani toping, $x$ ni emas'.replace(/\$/g, ''), skills: ['M.ALG.LIN1'], lesson: 'chiziqli-tenglama', blocks: ["Savol $x$ ni emas, $6x + 2$ kabi ifodani so‘rasa, $x$ ni topish ortiqcha bo‘lishi mumkin.",
      { ex: 'If $3x + 1 = 8$, what is the value of $6x + 2$?', steps: ['$6x + 2 = 2(3x + 1)$.', "Demak javob $2 \\cdot 8 = 16$. $x = \\frac{7}{3}$ ni topish shart emas."] },
      { rule: "Cheklov: so‘ralgan ifoda berilganining karrasi bo‘lmasa, bu usul ishlamaydi. $3x + 1 = 8$ dan $6x + 5$ ni topishda ozod hadni alohida to‘g‘rilang: $16 + 3 = 19$." },
      { q: [['If $2x - 3 = 7$, what is $4x - 6$?', '$14$'], ['If $5x + 4 = 11$, what is $10x + 8$?', '$22$'], ['If $\\frac{x}{3} = 4.5$, what is $\\frac{2x}{3}$?', '$9$']] }] },
    { id: 'b2', title: "Foizni ko‘paytuvchi bilan hisoblash", skills: ['M.PSD.PCT'], lesson: 'foiz-asl-narx', blocks: ["Ketma-ket foizlarni qo‘shmang, ko‘paytuvchilarni ko‘paytiring.",
      { ex: 'A price is increased by 10% and then by 20%. What is the total percent increase?', steps: ['$1.1 \\cdot 1.2 = 1.32$.', 'Jami 32%, 30% emas.'] },
      { rule: "Cheklov: ko‘paytuvchi usuli har foiz **oldingi natijadan** olinganda to‘g‘ri. Ikkala foiz ham asl narxdan olinsa, ular qo‘shiladi." },
      { q: [['Decreased by 50%, then increased by 50%: what percent of the original remains?', '$75\\%$'], ['Two successive 10% discounts equal what single discount?', '$19\\%$']] }] }] },
  { id: 'tipik-xatolar', title: 'SAT Math Common Mistakes', subtitle: 'Tipik xato, sababi va tuzatish', edition: '0.1', level: 'Barcha', lang: "O‘zbek + ingliz", planPages: 70, sample: true, planned: ['Birlik xatolari', 'Grafik o‘qishdagi xatolar', 'Statistika xatolari'], chapters: [
    { id: 'b1', title: 'Til sababli xatolar', skills: ['M.ALG.LIN1', 'M.PSD.PCT'], blocks: ["Bu xatolarda hisob to‘g‘ri, lekin tenglama noto‘g‘ri tuzilgan.",
      { tbl: { head: ['Shart', 'Xato', "To‘g‘ri", 'Tuzatish'], rows: [['5 less than twice $x$', '$5 - 2x$', '$2x - 5$', 'Avval "nimadan" kam, keyin qancha'], ['decreased to 20%', '$0.8x$', '$0.2x$', '**to** — natija'], ['at most 12', '$x \\ge 12$', '$x \\le 12$', "\"ko‘pi bilan\" deb o‘qing"], ['the original price', "yangi narxga foiz qo‘shish", "yangi narxni bo‘lish", 'Foiz nimadan olingan?'], ['twice the sum of $a$ and 3', '$2a + 3$', '$2(a + 3)$', '**sum** uchun qavs']] } },
      { q: [['Write: 7 less than three times $n$.', '$3n - 7$'], ['Write: twice the sum of $x$ and 5.', '$2(x + 5)$'], ['A value of 200 decreased to 30% of its original value. What is it now?', '$60$']] }] },
    { id: 'b2', title: 'Hisob va e’tibor xatolari', skills: ['M.ADV.NLEQ', 'M.GEO.TRI'], blocks: [
      { tbl: { head: ['Xato', 'Misol', 'Tekshirish'], rows: [["Noto‘g‘ri narsani topish", '$2x$ o‘rniga $x$', "Savolning oxirgi so‘zlarini qayta o‘qing"], ['Manfiy ishora', '$-(x - 3) = -x - 3$', "Qavs oldidagi minus har hadga ta’sir qiladi"], ['Yarim javob', '$x^2 = 49$, faqat 7', "Ikkala ildizni yozing, keyin tanlang"], ['Katetni qo‘shib topish', '$\\sqrt{10^2 + 6^2}$', 'Katet gipotenuzadan kichik bo‘lishi shart']] } },
      { q: [['Simplify $-(2x - 5)$.', '$-2x + 5$'], ['Solve $x^2 = 64$.', '$8$ and $-8$'], ['The hypotenuse is 13 and one leg is 5. What is the other leg?', '$12$']] }] }] },
  { id: 'oqish-grammatika', title: old('oqish-grammatika').title, subtitle: old('oqish-grammatika').subtitle, edition: '0.2', level: "Boshlang‘ich", lang: "O‘zbek + ingliz", planPages: 90, sample: true, planned: ['Dalil va jadval', 'Ikki matn', "Qaydlardan gap"], chapters: from('oqish-grammatika') },
];
// Blok ID matn mazmunidan: oldiga yangi blok qo‘shilsa ham eski izoh joyida qoladi
export function blockId(chapter: string, b: Block) {
  const s = JSON.stringify(b); let h = 5381; for (let k = 0; k < s.length; k++) h = ((h * 33) ^ s.charCodeAt(k)) >>> 0;
  return `${chapter}-${h.toString(36)}`;
}
