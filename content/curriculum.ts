// 20 haftalik dastur: [hafta, bo‘lim, ko‘nikma, mavzu]. lessonId va holat LESSONS ro‘yxatidan hisoblanadi.
export type Week = [week: number, section: 'MATH' | 'RW', skill: string, topic: string];
export const CURRICULUM: Week[] = [
  [0, 'MATH', 'M.FND.ARITH', 'Tayanch: kasr, manfiy son, amallar tartibi, sodda algebra'], [0, 'RW', 'R.FND.SENT', "Tayanch: ega-kesim, so‘z turkumi, savol kalitlari"],
  [1, 'MATH', 'M.ALG.LIN1', "Bir noma’lumli chiziqli tenglama"], [1, 'RW', 'R.SEC.BOUND', "Gap chegaralari: to‘liq va tobe gap"],
  [2, 'MATH', 'M.ALG.FUNC', 'Chiziqli funksiya va grafik'], [2, 'RW', 'R.SEC.BOUND', 'Punktuatsiya: nuqtali vergul, ikki nuqta, izoh'],
  [3, 'MATH', 'M.ALG.SYS', 'Tenglamalar sistemasi'], [3, 'RW', 'R.SEC.FORM', "Fe’l zamoni va ega-kesim moslashuvi"],
  [4, 'MATH', 'M.ALG.INEQ', 'Chiziqli tengsizlik'], [4, 'RW', 'R.SEC.FORM', 'Olmosh, parallel tuzilma, aniqlovchi'],
  [5, 'MATH', 'M.ADV.EQUIV', "Daraja, ildiz va ko‘phad"], [5, 'RW', 'R.CRA.WORDS', "So‘z ma’nosi: kontekst ishoralari"],
  [6, 'MATH', 'M.ADV.NLEQ', 'Kvadrat tenglama'], [6, 'RW', 'R.CRA.PURP', 'Matn tuzilishi va muallif maqsadi'],
  [7, 'MATH', 'M.ADV.EQUIV', 'Ratsional ifoda'], [7, 'RW', 'R.CRA.CROSS', 'Ikki matnni solishtirish'],
  [8, 'MATH', 'M.ADV.NLFUNC', 'Kvadrat va eksponensial funksiya'], [8, 'RW', 'R.CRA.WORDS', 'Aniq va mos so‘z tanlash'],
  [9, 'MATH', 'M.PSD.RATIO', 'Nisbat, tezlik, birliklar'], [9, 'RW', 'R.INF.MAIN', 'Asosiy fikr va tafsilot'],
  [10, 'MATH', 'M.PSD.PCT', 'Foiz va foizli model'], [10, 'RW', 'R.INF.EVID', 'Matndan dalil topish'],
  [11, 'MATH', 'M.PSD.DATA', 'Jadval, markaz va tarqoqlik'], [11, 'RW', 'R.INF.EVID', 'Jadval va diagrammadan dalil'],
  [12, 'MATH', 'M.PSD.DATA', 'Ehtimollik, tanlanma va xulosa'], [12, 'RW', 'R.INF.INFER', 'Mantiqiy xulosa'],
  [13, 'MATH', 'M.GEO.AREA', 'Yuza va hajm'], [13, 'RW', 'R.EXP.TRANS', "Mantiqiy o‘tish"],
  [14, 'MATH', 'M.GEO.CIRC', 'Aylana'], [14, 'RW', 'R.EXP.TRANS', "O‘tish: zidlik, natija va aniqlashtirish nozikliklari"],
  [15, 'MATH', 'M.GEO.TRI', "Burchak va uchburchak"], [15, 'RW', 'R.EXP.SYNTH', 'Qaydlardan maqsadli gap'],
  [16, 'MATH', 'M.GEO.TRI', 'Trigonometriya'], [16, 'RW', 'R.EXP.SYNTH', 'Aralash Expression of Ideas'],
  [17, 'MATH', 'M.ADV.NLFUNC', 'Zaif mavzu va grafik kalkulyator'], [17, 'RW', 'R.INF.MAIN', "Tez o‘qish strategiyasi"],
  [18, 'MATH', 'M.ALG.SYS', "To‘liq sinov 1 va xato tahlili"], [18, 'RW', 'R.INF.INFER', "To‘liq sinov 1 va xato tahlili"],
  [19, 'MATH', 'M.PSD.DATA', "To‘liq sinov 2, individual qayta mashq"], [19, 'RW', 'R.SEC.BOUND', "To‘liq sinov 2, individual qayta mashq"],
  [20, 'MATH', 'M.ALG.LIN1', "To‘liq sinov 3 va vaqt taqsimoti"], [20, 'RW', 'R.EXP.TRANS', "To‘liq sinov 3 va vaqt taqsimoti"],
];
// Tayyor darslar qaysi haftada turadi
export const LESSON_WEEK: Record<string, number> = { 'chiziqli-tenglama': 1, 'gap-chegaralari': 1, 'kvadrat-tenglama': 6, 'togri-uchburchak': 15, 'foiz-asl-narx': 10, transitions: 13 };
export const lessonOf = (week: number, section: string, lessons: { id: string; section: string }[]) => lessons.find((l) => l.section === section && LESSON_WEEK[l.id] === week)?.id ?? null;
