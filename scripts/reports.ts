// docs/ ichidagi curriculum.csv, coverage.csv, huquqlar-reyestri.csv va import namunalarini kontentdan yaratadi.
import { mkdirSync, writeFileSync } from 'node:fs';
import { SKILLS } from '../src/lib/domain';
import { CURRICULUM, lessonOf } from '../content/curriculum';
import { LESSONS } from '../content/lessons';
import { LICENSES, RESOURCES } from '../content/library';
import { MATH } from '../content/questions-math';
import { MATH2 } from '../content/questions-math2';
import { CARDS } from '../content/cards';
import { BOOKS } from '../content/books';
import { readFileSync, existsSync } from 'node:fs';
import { RW } from '../content/questions-rw';
mkdirSync('docs', { recursive: true });
const csv = (rows: (string | number)[][]) => '\uFEFF' + rows.map((r) => r.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : c)).join(',')).join('\r\n') + '\r\n';
const items = [...MATH, ...MATH2, ...RW], sec = (c: string) => SKILLS.find((s) => s[0] === c)![1];
const ls = LESSONS.map((l) => ({ id: l.id, section: sec(l.skill) }));
writeFileSync('docs/curriculum.csv', csv([['hafta', 'fan', 'domen', 'konikma_kodi', 'konikma', 'mavzu', 'dars_id', 'holat', 'otish_mezoni'],
  ...CURRICULUM.map(([w, s, k, t]) => { const id = lessonOf(w, s, ls); const sk = SKILLS.find((x) => x[0] === k)!; return [w === 0 ? 'tayanch' : w, s, sk[2], k, sk[3], t, id ?? '', id ? 'demo tayyor, ekspert kutilmoqda' : 'yozilmagan', w >= 17 ? "To‘liq sinov va xato tahlili" : "Ikki yangi to‘plamda 80%"]; })]));
const n = (k: string, f: (i: (typeof items)[number]) => boolean) => items.filter((i) => i.skill === k && f(i)).length;
const cov = SKILLS.map(([k, s, d, uz, en]) => {
  const lesson = LESSONS.filter((l) => l.skill === k).length, practice = n(k, (i) => i.bank === 'LESSON'), review = n(k, (i) => i.bank === 'REVIEW'), diag = n(k, (i) => i.bank === 'DIAGNOSTIC'), exam = n(k, (i) => i.bank === 'EXAM');
  const gaps = [!lesson && 'dars', !practice && 'mashq', !review && 'takrorlash', !(diag || exam) && 'tekshiruv'].filter(Boolean).join(' + ');
  return [k, s, d, en, uz, lesson, practice, review, diag, exam, gaps || "yo‘q"];
});
writeFileSync('docs/coverage.csv', csv([['kod', 'fan', 'rasmiy_domen', 'konikma_en', 'konikma_uz', 'dars', 'dars_mashqi', 'takrorlash_savoli', 'diagnostika', 'sinov', 'boshliq'], ...cov]));
writeFileSync('docs/huquqlar-reyestri.csv', csv([['id', 'owner', 'source_url', 'license', 'commercial_use', 'download_allowed', 'evidence', 'expires_at', 'resurslar'],
  ...LICENSES.map((l) => [l.id, l.owner, l.sourceUrl, l.license, String(l.commercialUse), String(l.downloadAllowed), l.evidence, '', RESOURCES.filter((r) => r.lic === l.id).map((r) => r.title).join('; ')])]));
const pages = existsSync('storage/pages.json') ? JSON.parse(readFileSync('storage/pages.json', 'utf8')) : {};
writeFileSync('docs/kontent-reyestri.csv', csv([['tur', 'id', 'nomi', 'hajm_hozir', 'reja', 'holat', 'huquq'],
  ...LESSONS.map((l) => ['dars', l.id, l.title, '12 savol', '', 'qoralama, ekspert kutilmoqda', 'original']),
  ...BOOKS.map((b) => ['kitob', b.id, b.title, `${b.chapters.length} bob, ${pages[b.id] ?? '?'} bet`, `${b.planPages} bet`, b.sample ? 'namuna' : 'sinov nashri', 'original']),
  ['lugat', 'cards', 'Aqlli lug‘at kartalari', CARDS.length, '1000+', 'qoralama, ekspert kutilmoqda', 'original'],
  ...(['LESSON', 'REVIEW', 'DIAGNOSTIC', 'EXAM'] as const).map((b) => ['savollar', b, { LESSON: 'Dars mashqlari', REVIEW: 'Takrorlash', DIAGNOSTIC: 'Diagnostika', EXAM: 'Yopiq sinov banki' }[b], items.filter((i) => i.bank === b).length, b === 'EXAM' ? '441' : b === 'LESSON' ? '1000' : '', 'qoralama, ekspert kutilmoqda', 'original'])]));
const sample = [
  { id: 'NAMUNA-1', bank: 'REVIEW', skill: 'M.PSD.RATIO', difficulty: 1, slot: 'review', passage: '', stem: 'A recipe uses 3 cups of rice for 4 people. How many cups are needed for 12 people?', choice_A: '6', why_A: "4 ga 8 qo‘shilgani uchun 3 ga 3 qo‘shilgan.", choice_B: '9', why_B: '', choice_C: '11', why_C: "Nisbat o‘rniga ayirma saqlangan: 3 + 8.", choice_D: '16', why_D: '12 va 4 qo‘shilgan.', answer: 'B', values: '', solution_en: '12 is 3 times 4, so 3 times 3 cups = 9 cups.', solution_uz: '12 kishi 4 kishidan 3 marta ko‘p: 3 · 3 = 9.', hint_1: '4 kishidan 12 kishiga necha marta oshdi?', hint_2: '3 ni 3 ga ko‘paytiring.', figure_json: '' },
  { id: 'NAMUNA-2', bank: 'REVIEW', skill: 'M.ALG.FUNC', difficulty: 2, slot: 'review', passage: '', stem: 'If f(x) = 2x - 7, what is the value of f(4)?', choice_A: '', why_A: '', choice_B: '', why_B: '', choice_C: '', why_C: '', choice_D: '', why_D: '', answer: '', values: '1', solution_en: '2(4) - 7 = 1.', solution_uz: "x o‘rniga 4 qo‘yamiz: 8 − 7 = 1.", hint_1: "x o‘rniga 4 qo‘ying.", hint_2: '8 − 7 ni hisoblang.', figure_json: '' },
];
writeFileSync('content/import-namuna.csv', csv([Object.keys(sample[0]), ...sample.map((s) => Object.values(s))]));
writeFileSync('content/import-namuna.json', JSON.stringify(items.filter((i) => i.id === 'PCT-R1' || i.id === 'TR-R1').map((i) => ({ ...i, id: `NAMUNA-${i.id}`, stem: i.stem + ' (sample)' })), null, 2) + '\n');
const off = cov.filter((c) => c[2] !== 'Foundation');
console.log(`qamrov: ${off.filter((c) => c[5]).length}/${off.length} rasmiy ko‘nikmada dars bor`);
