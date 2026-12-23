// Diagnostika tahlili va reja: sof funksiyalar, unit testlar bilan.
import { SKILLS, type Section } from './domain';

export type DiagRow = { skill: string; section: Section; slot: string; raw: string | null; correct: boolean | null; confidence: number | null };
export type LessonRef = { id: string; title: string; skill: string; section: Section; position: number; isFree: boolean };
export type DiagResult = {
  answered: number; total: number; unknown: number;
  sections: Record<Section, { correct: number; total: number; level: 'tayanch' | 'asosiy' | 'mustahkamlash'; lessonId: string | null }>;
  strongest: string | null; gaps: string[]; languageSignal: 'til' | 'tushuncha' | 'yoq' | 'noaniq';
  firstLessonId: string | null; offerExtra: boolean; extraDone: boolean;
};

export function weight(r: DiagRow) {
  if (r.correct) return [0.6, 0.6, 0.85, 1][r.confidence ?? 2];
  return r.correct === false && r.confidence === 1 ? 0.1 : 0;
}
export function analyze(rows: DiagRow[], lessons: LessonRef[], extraDone = false): DiagResult {
  const by = new Map<string, number[]>();
  for (const r of rows) by.set(r.skill, [...(by.get(r.skill) ?? []), weight(r)]);
  const order = SKILLS.map((s) => s[0]);
  const scored = [...by].map(([skill, w]) => ({ skill, n: w.length, s: w.reduce((a, b) => a + b, 0) / w.length }));
  const gaps = scored.filter((x) => x.s < 0.8).sort((a, b) => a.s - b.s || order.indexOf(a.skill) - order.indexOf(b.skill)).slice(0, 3).map((x) => x.skill);
  const strong = scored.filter((x) => x.s >= 0.6).sort((a, b) => b.s - a.s || b.n - a.n || order.indexOf(b.skill) - order.indexOf(a.skill))[0]?.skill ?? null;
  const sec = (section: Section) => {
    const rs = rows.filter((r) => r.section === section);
    const score = rs.reduce((a, r) => a + weight(r), 0) / Math.max(1, rs.length);
    const ls = lessons.filter((l) => l.section === section).sort((a, b) => a.position - b.position);
    const pick = ls.filter((l) => gaps.includes(l.skill)).sort((a, b) => gaps.indexOf(a.skill) - gaps.indexOf(b.skill))[0] ?? ls[0];
    return { score, correct: rs.filter((r) => r.correct).length, total: rs.length, level: score < 0.4 ? 'tayanch' as const : score < 0.8 ? 'asosiy' as const : 'mustahkamlash' as const, lessonId: pick?.id ?? null };
  };
  const m = sec('MATH'), r = sec('RW');
  // Har juft uchun alohida qaraymiz: til to‘sig‘i bitta juftda bo‘lsa ham signal
  const pairs = ['', 'math-'].filter((p) => rows.some((x) => x.slot === p + 'pair-uz')).map((p) => [rows.find((x) => x.slot === p + 'pair-uz')?.correct ?? false, rows.find((x) => x.slot === p + 'pair-en')?.correct ?? false]);
  const [uz, en] = pairs.find(([u, e]) => u && !e) ?? pairs.find(([u, e]) => !u && !e) ?? pairs[0] ?? [false, false];
  const unknown = rows.filter((x) => x.raw === '?' || !x.raw).length;
  const guesses = rows.filter((x) => x.raw && x.raw !== '?' && x.confidence === 1).length;
  const weak = !r.total || (m.total && m.score <= r.score) ? m : r;
  // Birinchi dars bepul bo‘lishi kerak: yo‘l to‘lov devoriga urilmasin
  const secOfWeak: Section = weak === m ? 'MATH' : 'RW';
  const free = lessons.filter((l) => l.section === secOfWeak && l.isFree).sort((a, b) => a.position - b.position)[0];
  const strip = ({ score: _, ...x }: typeof m) => x;
  return {
    answered: rows.length - unknown, total: rows.length, unknown, sections: { MATH: strip(m), RW: strip(r) },
    strongest: strong, gaps, languageSignal: uz && !en ? 'til' : !uz && !en ? 'tushuncha' : uz && en ? 'yoq' : 'noaniq',
    firstLessonId: free?.id ?? weak.lessonId, extraDone,
    offerExtra: !extraDone && (unknown + guesses >= 4 || uz !== en || [m, r].some((x) => x.total && x.score > 0.35 && x.score < 0.6)),
  };
}

export type Task = { title: string; minutes: number; href: string; lessonId?: string; locked?: boolean };
export type PlanDay = { offset: number; kind: 'study' | 'review' | 'rest'; tasks: Task[] };
export function weekPlan(res: DiagResult, lessons: LessonRef[], daily: 30 | 60 | 90, paid: boolean): PlanDay[] {
  const get = (id: string | null) => lessons.find((l) => l.id === id);
  const first = get(res.firstLessonId);
  const otherSec: Section = first?.section === 'MATH' ? 'RW' : 'MATH';
  const usable = (l: LessonRef) => paid || l.isFree;
  const second = lessons.filter((l) => l.section === otherSec && usable(l)).sort((a, b) => a.position - b.position)[0];
  const rest = lessons.filter((l) => l !== first && l !== second && usable(l));
  const seq = [first, second, ...rest].filter((l): l is LessonRef => !!l);
  const parts: Task[] = seq.flatMap((l) => [
    { title: `${l.title}: tushuntirish va misollar`, minutes: 20, href: `/dars/${l.id}`, lessonId: l.id },
    { title: `${l.title}: mustaqil savollar`, minutes: 25, href: `/dars/${l.id}#mustaqil`, lessonId: l.id },
  ]);
  const vocab: Task = { title: "Lug‘at: 6 ta inglizcha ibora", minutes: 10, href: '/lugat' };
  const drill: Task = { title: 'Aralash mashq: 5 savol', minutes: 15, href: '/mashq' };
  const ext: Task = { title: "Khan Academy: shu mavzuda qo‘shimcha mashq (tashqi sayt)", minutes: 30, href: '/kutubxona' };
  const perDay = daily === 30 ? 1 : 2;
  const study: Task[][] = Array.from({ length: 5 }, (_, d) => {
    const own = parts.slice(d * perDay, d * perDay + perDay);
    const day = own.length ? own : [drill];
    if (daily === 30) return day.length && day[0].minutes <= 20 ? [...day, vocab] : day;
    const extra = daily === 60 ? [vocab] : [vocab, ext];
    return [...day, ...extra];
  });
  return [
    ...study.map((tasks, i) => ({ offset: i, kind: 'study' as const, tasks })),
    { offset: 5, kind: 'review', tasks: [{ title: "Xatolar daftari: sababini belgilang va qayta ishlang", minutes: 20, href: '/xatolar' }, { title: 'Qisqa adaptiv sinov (demo)', minutes: 25, href: '/sinov' }].slice(0, daily === 30 ? 1 : 2) },
    { offset: 6, kind: 'rest', tasks: [] },
  ];
}

// 20 haftalik jadvalni imtihon sanasiga moslash: hafta yetmasa mavzular birlashtiriladi, so‘nggi hafta sinovga qoladi.
export function compressWeeks<T>(weeks: T[], available: number): T[][] {
  const n = Math.max(1, Math.min(weeks.length, Math.floor(available)));
  return Array.from({ length: n }, (_, i) => weeks.slice(Math.round((i * weeks.length) / n), Math.round(((i + 1) * weeks.length) / n)));
}

// Takrorlash: xatodan 1, 3, 7, 14 kun keyin. Oraliqlar: 1, 2, 4, 7 kun.
const GAPS = [1, 2, 4, 7];
export function nextReview(stage: number, correct: boolean, confidence: number, wasDue: boolean): { stage: number; days: number | null; resolved: boolean } {
  if (!correct) return { stage: 0, days: 1, resolved: false };
  if (!wasDue) return { stage, days: null, resolved: false }; // muddatidan oldin: jadval o‘zgarmaydi
  if (confidence <= 1) return { stage, days: GAPS[Math.min(stage, 3)], resolved: false }; // taxmin bilan topilgan
  const s = stage + 1;
  return s >= GAPS.length ? { stage: s, days: null, resolved: true } : { stage: s, days: GAPS[s], resolved: false };
}
