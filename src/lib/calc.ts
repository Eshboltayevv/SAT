// Grafik kalkulyator uchun ifoda o‘qigich (recursive descent). eval ishlatilmaydi.
const FN: Record<string, (x: number) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp,
};
export type Compiled = (x: number) => number;
export function compile(src: string): Compiled {
  const s = src.toLowerCase().replace(/\s+/g, '').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'pi').replace(/^(y|f\(x\))=/, '');
  if (!s) throw new Error("Ifoda bo‘sh");
  if (s.length > 200) throw new Error('Ifoda juda uzun');
  let i = 0;
  const err = (): never => { throw new Error(`Ifodani o‘qib bo‘lmadi (${i + 1}-belgi)`); };
  const add = (): Compiled => {
    let l = mul();
    while (s[i] === '+' || s[i] === '-') { const op = s[i++], a = l, b = mul(); l = op === '+' ? (x) => a(x) + b(x) : (x) => a(x) - b(x); }
    return l;
  };
  const mul = (): Compiled => {
    let l = unary();
    for (;;) {
      if (s[i] === '*' || s[i] === '/') { const op = s[i++], a = l, b = unary(); l = op === '*' ? (x) => a(x) * b(x) : (x) => a(x) / b(x); }
      else if (i < s.length && /[a-z(]/.test(s[i])) { const a = l, b = pow(); l = (x) => a(x) * b(x); } // 2x, 3(x+1)
      else return l;
    }
  };
  const unary = (): Compiled => { if (s[i] === '-') { i++; const a = unary(); return (x) => -a(x); } if (s[i] === '+') { i++; return unary(); } return pow(); };
  const pow = (): Compiled => { const a = atom(); if (s[i] === '^') { i++; const b = unary(); return (x) => a(x) ** b(x); } return a; };
  const atom = (): Compiled => {
    const num = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (num) { i += num[0].length; const v = Number(num[0]); return () => v; }
    if (s[i] === '(') { i++; const e = add(); if (s[i++] !== ')') err(); return e; }
    for (const f of Object.keys(FN)) if (s.startsWith(f + '(', i)) { i += f.length + 1; const e = add(); if (s[i++] !== ')') err(); return (x) => FN[f](e(x)); }
    if (s.startsWith('pi', i)) { i += 2; return () => Math.PI; }
    if (s[i] === 'x') { i++; return (x) => x; }
    if (s[i] === 'e') { i++; return () => Math.E; }
    return err();
  };
  const out = add();
  if (i !== s.length) err();
  return out;
}
