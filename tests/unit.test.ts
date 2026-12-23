import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { compile } from '../src/lib/calc';
import { analyze, compressWeeks, nextReview, weekPlan, type DiagRow, type LessonRef } from '../src/lib/plan';
import { checkSpr, grade, validateSpr } from '../src/lib/spr';
import { checkItems, parseItems } from '../src/server/import';
import { clickSign, type ClickParams } from '../src/server/pay';
import { MATH } from '../content/questions-math';
import { RW } from '../content/questions-rw';
import { HANDBOOKS } from '../content/handbooks';
import { LESSONS } from '../content/lessons';
import { PHRASES } from '../content/phrases';
import { CURRICULUM } from '../content/curriculum';
import { FULL_CONFIG, SKILLS } from '../src/lib/domain';
import { readFileSync } from 'node:fs';

describe('son javob (SPR)', () => {
  const k = (...values: string[]) => ({ values });
  it.each([['5', '5'], ['5.0', '5'], ['-7/2', '-7/2'], ['-3.5', '-7/2'], ['14/4', '7/2'], ['.5', '1/2'], ['0.5', '1/2'], ['.6666', '2/3'], ['.6667', '2/3'], ['0.666', '2/3'], ['0.667', '2/3'], ['-.6667', '-2/3'], ['-0.667', '-2/3'], ['1.333', '4/3'], ['\u22125', '-5'], [' 3 / 4 ', '3/4'], ['12.33', '37/3']])('%s = %s qabul', (raw, key) => expect(checkSpr(raw, k(key)).ok).toBe(true));
  it.each([['0.66', '2/3'], ['.67', '2/3'], ['.666', '2/3'], ['0.668', '2/3'], ['1.33', '4/3'], ['5', '-5'], ['.6667', '-2/3'], ['0.33', '1/3']])('%s = %s rad', (raw, key) => expect(checkSpr(raw, k(key)).ok).toBe(false));
  it.each(['3 1/2', '1/0', '123456', '-1234567', '2+2', 'alert(1)', '3,5', '', '--5', '1/2/3', '1e5'])('"%s" yozish qoidasiga mos emas', (r) => expect(validateSpr(r)).toBeTruthy());
  it("bo‘sh va Bilmayman xato emas, javobsiz", () => { expect(grade('MC', '?', { label: 'A' })).toBeNull(); expect(grade('SPR', null, { values: ['1'] })).toBeNull(); });
});
describe('kalkulyator', () => {
  it.each([['2x+3', 2, 7], ['y=x^2-4', 3, 5], ['-2^2', 0, -4], ['2^-1', 0, 0.5], ['3(x+1)', 1, 6], ['240/0.8', 0, 300], ['sqrt(16)+abs(-2)', 0, 6], ['2pi', 0, 2 * Math.PI], ['2^3^2', 0, 512], ['1/2x', 4, 2]])('%s, x=%s', (e, x, v) => expect(compile(e)(x)).toBeCloseTo(v as number));
  it.each(['', '2+', 'constructor', 'alert(1)', '(1', 'x;1', '1..2'])('"%s" rad', (e) => expect(() => compile(e)).toThrow());
});
describe('kontent', () => {
  const all = [...MATH, ...RW];
  const num = (t: string) => { const s = t.replace(/[${}%\\,]/g, '').replace(/^(-?\d+)frac(\d)(\d)$/, (_, a, b, c) => String(Number(a) + Number(b) / Number(c))); const f = /^(-?)frac(\d+?)(\d+)$/.exec(s); const m = /\\frac\{(\d+)\}\{(\d+)\}/.exec(t); if (/^\$\\frac/.test(t) && m) return Number(m[1]) / Number(m[2]); return f && !m ? NaN : Number(s); };
  it("nazoratdan o‘tadi: kalit, sabab, dublikat, rasm", () => expect(checkItems(all).filter((i) => i.level === 'xato')).toEqual([]));
  it("Math kalitlari mustaqil hisob bilan mos", () => {
    let n = 0;
    for (const q of MATH) { if (q.calc == null) continue; n++;
      if (q.values) for (const v of q.values) { const [a, b] = v.split('/').map(Number); expect(b ? a / b : a, q.id).toBeCloseTo(q.calc, 9); }
      else { const vs = q.choices!.map((c) => num(c[0])); const i = 'ABCD'.indexOf(q.a!); expect(vs[i], q.id).toBeCloseTo(q.calc, 6); vs.forEach((v, j) => { if (j !== i) expect(Math.abs(v - q.calc!) > 1e-6, `${q.id} ${j}`).toBe(true); }); } }
    expect(n).toBeGreaterThanOrEqual(40);
  });
  it('hajm: 20 diagnostika, 32 dars mashqi, 54 ibora', () => {
    const d = all.filter((q) => q.bank === 'DIAGNOSTIC' && q.slot !== 'extra');
    expect(d.filter((q) => q.id.startsWith('DM')).length).toBe(10); expect(d.length).toBe(20);
    expect(all.filter((q) => q.slot === 'guided' || q.slot === 'indep').length).toBe(32);
    expect(PHRASES.flatMap((p) => p.items).length).toBeGreaterThanOrEqual(50);
  });
  it('barcha formulalar KaTeX da xatosiz', () => {
    const walk = (x: unknown): string[] => typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(walk) : [];
    for (const s of walk([all, HANDBOOKS, LESSONS, PHRASES])) { expect((s.match(/\$/g) ?? []).length % 2 === 0 || /^\$?\d/.test(s) || s.includes('$2') , s).toBe(true); for (const m of s.match(/\$[^$]+\$/g) ?? []) expect(() => katex.renderToString(m.slice(1, -1), { throwOnError: true }), m).not.toThrow(); }
  });
  it("dasturda har rasmiy ko‘nikma bor", () => { for (const [c, , d] of SKILLS) if (d !== 'Foundation') expect(CURRICULUM.some((w) => w[2] === c), c).toBe(true); });
  it('rasmiy tuzilma: 98 savol, 134 + 10 daqiqa', () => { const s = FULL_CONFIG.steps; expect(s.reduce((a, x) => a + x.questions, 0)).toBe(98); expect(s.reduce((a, x) => a + x.seconds, 0) / 60).toBe(144); });
  it('import nazorati xatolarni ushlaydi', () => {
    expect(checkItems(parseItems(readFileSync('content/import-namuna.csv', 'utf8'))).filter((i) => i.level === 'xato')).toEqual([]);
    expect(checkItems(parseItems(readFileSync('content/import-namuna.json', 'utf8')))).toEqual([]);
    const q = MATH[0];
    const t = checkItems([{ ...q, a: 'E' }, { ...q, id: 'D2' }, { ...q, id: 'D3', stem: 'Which point is in the figure shown?', choices: q.choices!.slice(0, 3) }, { ...q, id: 'D4', stem: 'n', choices: undefined, values: ['3 1/2'] }]).map((i) => i.text).join('|');
    for (const w of ['Kalit', 'Dublikat', 'rasm', '4 ta variant', 'yozish qoidasiga']) expect(t).toContain(w);
  });
});
describe('reja', () => {
  const L: LessonRef[] = [{ id: 'm1', title: 'M1', skill: 'M.PSD.PCT', section: 'MATH', position: 1, isFree: true }, { id: 'm2', title: 'M2', skill: 'M.ALG.LIN1', section: 'MATH', position: 2, isFree: false }, { id: 'r1', title: 'R1', skill: 'R.EXP.TRANS', section: 'RW', position: 1, isFree: true }, { id: 'r2', title: 'R2', skill: 'R.SEC.BOUND', section: 'RW', position: 2, isFree: false }];
  const rows = (m: boolean, r: boolean, en = m): DiagRow[] => [...MATH, ...RW].filter((q) => q.bank === 'DIAGNOSTIC' && q.slot !== 'extra').map((q) => { const s = q.id.startsWith('DM') ? 'MATH' as const : 'RW' as const; return { skill: q.skill, section: s, slot: q.slot!, raw: 'A', correct: q.slot === 'pair-en' ? en : s === 'MATH' ? m : r, confidence: 3 }; });
  it('kuchli Math zaif ingliz tili sabab orqaga qaytmaydi', () => { const x = analyze(rows(true, false), L); expect(x.sections.MATH.level).toBe('mustahkamlash'); expect(x.sections.RW.level).toBe('tayanch'); expect(x.firstLessonId).toBe('r1'); expect(x.gaps.length).toBe(3); });
  it("til to‘sig‘i signali", () => { const x = analyze(rows(true, true, false), L); expect(x.languageSignal).toBe('til'); expect(x.offerExtra).toBe(true); });
  it.each([30, 60, 90] as const)("%s daqiqa: 7 kun, 5+1+1, vaqtga sig‘adi, yopiq dars yo‘q", (d) => { const p = weekPlan(analyze(rows(false, false), L), L, d, false); expect(p.map((x) => x.kind)).toEqual(['study', 'study', 'study', 'study', 'study', 'review', 'rest']); for (const x of p) { expect(x.tasks.reduce((a, t) => a + t.minutes, 0)).toBeLessThanOrEqual(d + 5); for (const t of x.tasks) expect(['m2', 'r2']).not.toContain(t.lessonId); } });
  it('yaqin imtihon: haftalar birlashadi, mavzu yo\'qolmaydi', () => { const w = Array.from({ length: 20 }, (_, i) => i); for (const n of [0, 1, 7, 13, 20, 40]) { const g = compressWeeks(w, n); expect(g.flat()).toEqual(w); expect(g.length).toBe(Math.max(1, Math.min(20, n))); } });
  it('takrorlash 1, 3, 7, 14-kun', () => { let day = 1, s = 0; const days = [day]; for (;;) { const n = nextReview(s, true, 3, true); if (n.resolved) break; day += n.days!; days.push(day); s = n.stage; } expect(days).toEqual([1, 3, 7, 14]); expect(nextReview(3, false, 3, true)).toMatchObject({ stage: 0, days: 1 }); expect(nextReview(1, true, 1, true)).toMatchObject({ stage: 1, days: 2 }); });
});
it('Click imzosi formulasi', () => { const p = { click_trans_id: '1', service_id: '2', merchant_trans_id: '3', merchant_prepare_id: '9', amount: '100', action: '0', sign_time: 't' } as ClickParams; expect(clickSign(p, 's')).not.toBe(clickSign({ ...p, action: '1' }, 's')); expect(clickSign(p, 's')).toMatch(/^[0-9a-f]{32}$/); });
