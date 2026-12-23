// Son yoziladigan javob (SPR). Foydalanuvchi matni hech qachon kod sifatida bajarilmaydi.
// Qoidalar: musbat javob 5, manfiy 6 belgigacha; aralash son yo‘q; uzun o‘nli kasr
// kiritish joyini to‘liq egallagan holda kesiladi yoki yaxlitlanadi (docs/research.md).
export type SprKey = { values: string[] }; // "300000", "-7/2", "0.375"

type Frac = { n: bigint; d: bigint };
const RE = /^-?(\d+\/\d+|\d+\.?\d*|\.\d+)$/;

export function toFrac(s: string): Frac | null {
  if (!RE.test(s)) return null;
  const neg = s.startsWith('-');
  const b = neg ? s.slice(1) : s;
  let n: bigint, d: bigint;
  if (b.includes('/')) { const [x, y] = b.split('/'); n = BigInt(x); d = BigInt(y); }
  else { const [i, f = ''] = b.split('.'); n = BigInt((i || '0') + f); d = 10n ** BigInt(f.length); }
  if (d === 0n) return null;
  return { n: neg ? -n : n, d };
}

export type SprCheck = { ok: boolean; error?: string };
export function normalizeSpr(raw: string) {
  return raw.trim().replace(/[\u2212\u2013]/g, '-').replace(/\s*\/\s*/g, '/');
}
export function validateSpr(raw: string): string | null {
  const s = normalizeSpr(raw);
  if (!s) return "Javob bo‘sh";
  if (/\d\s+\d/.test(s)) return "Aralash son yozilmaydi: 3 1/2 o‘rniga 7/2 yoki 3.5 yozing";
  if (s.includes(',')) return "Vergul ishlatilmaydi: o‘nli kasrda nuqta yozing (3.5)";
  if (!RE.test(s)) return 'Faqat raqam, minus, nuqta va / belgisi ishlatiladi';
  if (s.length > (s.startsWith('-') ? 6 : 5)) return 'Musbat javob 5, manfiy javob 6 belgidan oshmasin';
  if (!toFrac(s)) return "Maxraj nol bo‘la olmaydi";
  return null;
}

export function checkSpr(raw: string, key: SprKey): SprCheck {
  const error = validateSpr(raw);
  if (error) return { ok: false, error };
  const s = normalizeSpr(raw);
  const a = toFrac(s)!;
  for (const v of key.values) {
    const k = toFrac(v);
    if (!k) continue;
    if (a.n * k.d === k.n * a.d) return { ok: true };
    // Kesilgan yoki yaxlitlangan o‘nli kasr: faqat kiritish joyi to‘liq ishlatilganda qabul qilinadi
    const body = s.replace('-', '');
    const m = body.match(/^(\d*)\.(\d+)$/);
    if (m && (a.n < 0n) === (k.n < 0n)) {
      const places = m[2].length;
      const abs = k.n < 0n ? -k.n : k.n;
      const intLen = (abs / k.d).toString();
      const full = body.length === 5 && (m[1] || '0') === intLen;
      if (!full) continue;
      const scale = 10n ** BigInt(places);
      const got = BigInt((m[1] || '0') + m[2]);
      const trunc = (abs * scale) / k.d;
      const round = (2n * abs * scale + k.d) / (2n * k.d);
      if (got === trunc || got === round) return { ok: true };
    }
  }
  return { ok: false };
}

export type AnswerKey = { label?: string; values?: string[] };
export function grade(type: string, raw: string | null | undefined, key: AnswerKey): boolean | null {
  if (raw == null || raw === '' || raw === '?') return null; // '?' — "Bilmayman"
  return type === 'MC' ? raw === key.label : checkSpr(raw, { values: key.values ?? [] }).ok;
}
