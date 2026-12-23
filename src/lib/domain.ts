// Ko‘nikmalar, tariflar va konfiguratsiya. Rasmiy domen nomlari inglizcha saqlanadi.
export type Section = 'MATH' | 'RW';
export const SECTION_NAME: Record<Section, string> = { MATH: 'Math', RW: 'Reading and Writing' };

// [kod, bo‘lim, domen, UZ nom, EN nom, tayanch ko‘nikmalar]
export const SKILLS: [string, Section, string, string, string, string[]][] = [
  ['M.FND.ARITH', 'MATH', 'Foundation', 'Kasr, ishora va amallar', 'Fractions and signed numbers', []],
  ['M.ALG.LIN1', 'MATH', 'Algebra', "Bir noma’lumli chiziqli tenglama", 'Linear equations in one variable', ['M.FND.ARITH']],
  ['M.ALG.FUNC', 'MATH', 'Algebra', 'Chiziqli funksiya va grafik', 'Linear functions', ['M.ALG.LIN1']],
  ['M.ALG.SYS', 'MATH', 'Algebra', 'Chiziqli tenglamalar sistemasi', 'Systems of two linear equations', ['M.ALG.LIN1']],
  ['M.ALG.INEQ', 'MATH', 'Algebra', 'Chiziqli tengsizlik', 'Linear inequalities', ['M.ALG.LIN1']],
  ['M.ADV.EQUIV', 'MATH', 'Advanced Math', 'Teng ifodalar, daraja va ildiz', 'Equivalent expressions', ['M.ALG.LIN1']],
  ['M.ADV.NLEQ', 'MATH', 'Advanced Math', 'Kvadrat va nochiziqli tenglama', 'Nonlinear equations', ['M.ADV.EQUIV']],
  ['M.ADV.NLFUNC', 'MATH', 'Advanced Math', 'Nochiziqli funksiya', 'Nonlinear functions', ['M.ADV.NLEQ']],
  ['M.PSD.RATIO', 'MATH', 'Problem-Solving and Data Analysis', 'Nisbat, tezlik va birliklar', 'Ratios, rates, and units', ['M.FND.ARITH']],
  ['M.PSD.PCT', 'MATH', 'Problem-Solving and Data Analysis', 'Foiz', 'Percentages', ['M.FND.ARITH']],
  ['M.PSD.DATA', 'MATH', 'Problem-Solving and Data Analysis', 'Jadval, statistika va ehtimollik', 'Data, statistics, and probability', ['M.PSD.RATIO']],
  ['M.GEO.AREA', 'MATH', 'Geometry and Trigonometry', 'Yuza va hajm', 'Area and volume', ['M.FND.ARITH']],
  ['M.GEO.TRI', 'MATH', 'Geometry and Trigonometry', 'Burchak, uchburchak va trigonometriya', 'Angles, triangles, and trigonometry', ['M.ALG.LIN1']],
  ['M.GEO.CIRC', 'MATH', 'Geometry and Trigonometry', 'Aylana', 'Circles', ['M.GEO.AREA']],
  ['M.LANG.TERMS', 'MATH', 'Foundation', 'Matematik ingliz tili', 'Mathematical English', []],
  ['R.FND.SENT', 'RW', 'Foundation', 'Ega, kesim va sodda matn', 'Subject, verb, and simple text', []],
  ['R.INF.MAIN', 'RW', 'Information and Ideas', 'Asosiy fikr va tafsilot', 'Central ideas and details', ['R.FND.SENT']],
  ['R.INF.EVID', 'RW', 'Information and Ideas', 'Matn va jadvaldan dalil', 'Command of evidence', ['R.INF.MAIN']],
  ['R.INF.INFER', 'RW', 'Information and Ideas', 'Xulosa', 'Inferences', ['R.INF.MAIN']],
  ['R.CRA.WORDS', 'RW', 'Craft and Structure', "So‘zning kontekstdagi ma’nosi", 'Words in context', ['R.FND.SENT']],
  ['R.CRA.PURP', 'RW', 'Craft and Structure', 'Matn tuzilishi va maqsadi', 'Text structure and purpose', ['R.INF.MAIN']],
  ['R.CRA.CROSS', 'RW', 'Craft and Structure', 'Ikki matn aloqasi', 'Cross-text connections', ['R.INF.MAIN']],
  ['R.EXP.TRANS', 'RW', 'Expression of Ideas', "Mantiqiy o‘tish", 'Transitions', ['R.FND.SENT']],
  ['R.EXP.SYNTH', 'RW', 'Expression of Ideas', 'Qaydlardan maqsadli gap', 'Rhetorical synthesis', ['R.INF.MAIN']],
  ['R.SEC.BOUND', 'RW', 'Standard English Conventions', 'Gap chegaralari va punktuatsiya', 'Boundaries', ['R.FND.SENT']],
  ['R.SEC.FORM', 'RW', 'Standard English Conventions', "Fe’l, olmosh va moslashuv", 'Form, structure, and sense', ['R.FND.SENT']],
];
export const skillName = (code: string) => SKILLS.find((s) => s[0] === code)?.[3] ?? code;
export const OFFICIAL_DOMAINS = [...new Set(SKILLS.map((s) => s[2]))].filter((d) => d !== 'Foundation');

export type Cap = 'vocab' | 'mock' | 'math' | 'english' | 'teacher' | 'org';
type Plan = { name: string; price: number; days: number; open: boolean; caps: Cap[]; legacy?: boolean; items: string[] };
// Tarif, rol va imkoniyat alohida. Yangi katalog FEATURE_OFF=catalog2 bilan o‘chiriladi, eski obunalar har doim ishlaydi.
export const PLANS = {
  FREE: { name: 'Bepul', price: 0, days: 0, open: true, caps: [], items: ['Diagnostika va kunlik reja', 'Har fandan 1 tadan dars', 'Lug‘at namunasi va mini-test', 'Rasmiy manbalarga havolalar'] },
  VOCAB: { name: 'Vocabulary Pro', price: 29000, days: 30, open: true, caps: ['vocab'], items: ['Butun lug‘at, 10 mashq rejimi', 'Takrorlash va talaffuz', 'Shaxsiy lug‘at PDF'] },
  MOCK: { name: 'Mock Exam Pro', price: 49000, days: 30, open: true, caps: ['mock'], items: ['Tayyor sinovlar', 'Natija tahlili'] },
  MATH: { name: 'SAT Math', price: 79000, days: 30, open: true, caps: ['math', 'vocab', 'mock'], items: ['Math darslari va lug‘at', 'Mashqlar va Math sinovi', 'Kitoblar va shaxsiy PDF'] },
  ENGLISH: { name: 'SAT English', price: 79000, days: 30, open: true, caps: ['english', 'mock'], items: ['Reading and Writing darslari', 'Mashqlar va sinov'] },
  COMPLETE: { name: 'SAT Complete', price: 129000, days: 30, open: true, caps: ['math', 'english', 'vocab', 'mock'], items: ['Ikkala fan', 'Lug‘at, kitoblar va sinovlar'] },
  TEACHER: { name: 'Teacher Pro', price: 149000, days: 30, open: true, caps: ['teacher', 'math', 'vocab', 'mock'], items: ['SAT Math tarifidagi hamma narsa', 'Guruhlar va topshiriqlar', 'A/B/C/D tarqatmalar, PDF va XLSX hisobot'] },
  CENTER: { name: 'Education Center', price: 499000, days: 30, open: false, caps: ['org', 'teacher', 'math', 'english', 'vocab', 'mock'], items: ['Bir nechta o‘qituvchi', 'Tashkilot va kvotalar'] },
  SOLO: { name: 'Mustaqil', price: 99000, days: 30, open: true, legacy: true, caps: ['math', 'english', 'vocab', 'mock'], items: ['Barcha tayyor darslar', 'PDF qo‘llanmalar', 'Savollar banki', 'Sinov va xatolar tahlili'] },
  MENTOR: { name: 'Mentor', price: 249000, days: 30, open: false, legacy: true, caps: ['math', 'english', 'vocab', 'mock'], items: ['Mustaqil tarifdagi hamma narsa', 'Haftalik kichik guruh tahlili'] },
} satisfies Record<string, Plan>;
export type PlanId = keyof typeof PLANS;

export const CAUSES = [['concept', "Tushunchani bilmadim"], ['language', 'Inglizcha shartni tushunmadim'], ['calc', 'Hisobda adashdim'], ['time', 'Vaqt yetmadi'], ['careless', "E’tiborsizlik"]] as const;
export const REVIEW_DAYS = [1, 3, 7, 14];
export const DAY = 86400000;

// Rasmiy tuzilma (College Board, docs/research.md). Marshrut chegarasi — ichki pilot gipoteza.
export const FULL_CONFIG = {
  version: 'digital-sat-2026-12', breakSeconds: 600, routeThreshold: 0.65, graceMs: 3000, warnSeconds: 300,
  steps: [
    { section: 'RW', stage: 1, seconds: 1920, questions: 27 }, { section: 'RW', stage: 2, seconds: 1920, questions: 27 },
    { section: 'BREAK', stage: 0, seconds: 600, questions: 0 },
    { section: 'MATH', stage: 1, seconds: 2100, questions: 22 }, { section: 'MATH', stage: 2, seconds: 2100, questions: 22 },
  ],
};
export type ExamConfig = typeof FULL_CONFIG;
export const DEMO_CONFIG: ExamConfig = {
  ...FULL_CONFIG, version: 'short-demo-1', breakSeconds: 60, warnSeconds: 60,
  steps: [
    { section: 'RW', stage: 1, seconds: 300, questions: 4 }, { section: 'RW', stage: 2, seconds: 240, questions: 3 },
    { section: 'BREAK', stage: 0, seconds: 60, questions: 0 },
    { section: 'MATH', stage: 1, seconds: 420, questions: 4 }, { section: 'MATH', stage: 2, seconds: 360, questions: 3 },
  ],
};
export const MATH_ONLY_CONFIG: ExamConfig = { ...FULL_CONFIG, version: 'math-only-2026-12', steps: FULL_CONFIG.steps.filter((x) => x.section === 'MATH') };
export const MATH_DEMO_CONFIG: ExamConfig = { ...DEMO_CONFIG, version: 'math-demo-1', steps: DEMO_CONFIG.steps.filter((x) => x.section === 'MATH') };
export const MATH_DOMAINS = ['Algebra', 'Advanced Math', 'Problem-Solving and Data Analysis', 'Geometry and Trigonometry'];
export const uzs = (n: number) => n.toLocaleString('ru-RU').replace(/[\u00a0\u202f,]/g, ' ') + " so‘m";
