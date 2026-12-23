import katex from 'katex';
import type { ReactNode } from 'react';
import type { Block } from '../../content/blocks';
import type { Figure as Fig } from '../../content/types';

// $...$ formula, **...** qalin. Boshqa HTML talqin qilinmaydi.
export function Rich({ children }: { children: string }) {
  return <>{children.split(/(\$[^$]+\$|\*\*[^*]+\*\*)/).map((p, i): ReactNode => {
    if (p.length > 2 && p.startsWith('$') && p.endsWith('$')) return <span key={i} dangerouslySetInnerHTML={{ __html: katex.renderToString(p.slice(1, -1), { throwOnError: false, output: 'htmlAndMathml' }) }} />;
    if (p.startsWith('**') && p.endsWith('**') && p.length > 4) return <b key={i}><Rich>{p.slice(2, -2)}</Rich></b>;
    return p;
  })}</>;
}
const F = 13;
export function Figure({ fig }: { fig: Fig }) {
  const cap = fig.caption && <figcaption><Rich>{fig.caption}</Rich></figcaption>;
  if (fig.kind === 'table') return <figure className="fig"><Table head={fig.head} rows={fig.rows.map((r) => r.map(String))} />{cap}</figure>;
  let svg: ReactNode = null;
  if (fig.kind === 'tape') {
    const sum = fig.parts.reduce((a, p) => a + p.value, 0);
    let x = 1;
    const seg = fig.parts.map((p) => { const w = (p.value / sum) * 418, x0 = x; x += w; return { ...p, w, x0, out: p.label.length * 7.4 > w - 8 }; });
    const top = seg.some((p) => p.out) ? 22 : 2; // tor bo‘lakning yozuvi lenta ustiga chiqariladi
    svg = <svg viewBox={`0 0 420 ${top + 54}`} role="img" aria-label={fig.parts.map((p) => p.label).join(', ')}>
      {seg.map((p, i) => { const end = p.x0 + p.w > 300; return <g key={i}><rect x={p.x0} y={top + 2} width={p.w} height={48} className={p.tone === 'off' ? 'f-off' : 'f-on'} />
        {p.out ? <text x={end ? p.x0 + p.w : p.x0} y={15} textAnchor={end ? 'end' : 'start'} fontSize={F} className="f-t">{p.label}</text> : <text x={p.x0 + p.w / 2} y={top + 31} textAnchor="middle" fontSize={F} className={p.tone === 'off' ? 'f-t' : 'f-ton'}>{p.label}</text>}</g>; })}
    </svg>;
  }
  if (fig.kind === 'numline') {
    const X = (v: number) => 20 + ((v - fig.from) / (fig.to - fig.from)) * 380, a = X(fig.at), e = fig.dir === 'right' ? 412 : 8;
    svg = <svg viewBox="0 0 420 56" role="img" aria-label={fig.caption}>
      <line x1={8} x2={412} y1={22} y2={22} className="f-axis" />
      {Array.from({ length: fig.to - fig.from + 1 }, (_, i) => fig.from + i).map((v) => <g key={v}><line x1={X(v)} x2={X(v)} y1={17} y2={27} className="f-axis" /><text x={X(v)} y={46} fontSize={F} textAnchor="middle" className="f-t">{v}</text></g>)}
      <line x1={a} x2={e} y1={22} y2={22} className="f-ray" /><path d={fig.dir === 'right' ? 'M404 15l9 7-9 7' : 'M16 15l-9 7 9 7'} className="f-rayhead" />
      <circle cx={a} cy={22} r={7} className={fig.closed ? 'f-dot' : 'f-open'} />
    </svg>;
  }
  if (fig.kind === 'line') {
    const W = 340, H = 230, X = (v: number) => 46 + (v / fig.xMax) * (W - 62), Y = (v: number) => H - 42 - (v / fig.yMax) * (H - 60);
    const end = Math.min(fig.xMax, (fig.yMax - fig.b) / fig.m), step = Math.max(1, Math.round(fig.yMax / 5));
    svg = <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${fig.xLabel}, ${fig.yLabel}`} style={{ maxWidth: 380 }}>
      {Array.from({ length: fig.xMax + 1 }, (_, i) => <g key={i}><line x1={X(i)} x2={X(i)} y1={Y(0)} y2={Y(fig.yMax)} className="f-grid" /><text x={X(i)} y={Y(0) + 16} fontSize={12} textAnchor="middle" className="f-t">{i}</text></g>)}
      {Array.from({ length: Math.floor(fig.yMax / step) + 1 }, (_, i) => i * step).map((v) => <g key={v}><line x1={X(0)} x2={X(fig.xMax)} y1={Y(v)} y2={Y(v)} className="f-grid" /><text x={X(0) - 7} y={Y(v) + 4} fontSize={12} textAnchor="end" className="f-t">{v}</text></g>)}
      <line x1={X(0)} x2={X(fig.xMax)} y1={Y(0)} y2={Y(0)} className="f-axis" /><line x1={X(0)} x2={X(0)} y1={Y(0)} y2={Y(fig.yMax)} className="f-axis" />
      <line x1={X(0)} y1={Y(fig.b)} x2={X(end)} y2={Y(fig.b + fig.m * end)} className="f-ray" /><circle cx={X(0)} cy={Y(fig.b)} r={4.5} className="f-dot" />
      <text x={(X(0) + X(fig.xMax)) / 2} y={H - 6} fontSize={12} textAnchor="middle" className="f-t">{fig.xLabel}</text>
      <text x={12} y={(Y(0) + Y(fig.yMax)) / 2} fontSize={12} textAnchor="middle" className="f-t" transform={`rotate(-90 12 ${(Y(0) + Y(fig.yMax)) / 2})`}>{fig.yLabel}</text>
    </svg>;
  }
  if (fig.kind === 'triangle') svg = <svg viewBox="0 0 280 170" role="img" aria-label={`Right triangle: legs ${fig.a}, ${fig.b}; hypotenuse ${fig.c}`} style={{ maxWidth: 280 }}>
    <path d="M40 20V140H240Z" className="f-tri" /><path d="M40 126h14v14" className="f-axis" fill="none" />
    <text x={22} y={85} fontSize={15} textAnchor="middle" className="f-t">{fig.a}</text><text x={135} y={161} fontSize={15} textAnchor="middle" className="f-t">{fig.b}</text><text x={152} y={70} fontSize={15} className="f-t">{fig.c}</text>
  </svg>;
  if (fig.kind === 'bars') {
    const max = Math.max(...fig.bars.map((b) => b[1]));
    svg = <svg viewBox={`0 0 420 ${fig.bars.length * 30 + 4}`} role="img" aria-label={fig.unit}>{fig.bars.map(([l, v], i) => <g key={l}><text x={110} y={i * 30 + 20} fontSize={F} textAnchor="end" className="f-t">{l}</text><rect x={118} y={i * 30 + 6} width={(v / max) * 240} height={20} className="f-on" /><text x={124 + (v / max) * 240} y={i * 30 + 21} fontSize={F} className="f-t">{v}</text></g>)}</svg>;
  }
  return <figure className="fig">{svg}{cap}</figure>;
}
export function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return <div className="tbl"><table><thead><tr>{head.map((h) => <th key={h}><Rich>{h}</Rich></th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}><Rich>{c}</Rich></td>)}</tr>)}</tbody></table></div>;
}
export function Worked({ ex, steps, n }: { ex: string; steps: string[]; n?: number }) {
  return <div className="worked"><p className="tag">{n ? `Yechilgan misol ${n}` : 'Yechilgan misol'}</p><p className="en"><Rich>{ex}</Rich></p><ol>{steps.map((s, i) => <li key={i}><Rich>{s}</Rich></li>)}</ol></div>;
}
export function Blocks({ blocks, numberFrom = 1 }: { blocks: Block[]; numberFrom?: number }) {
  let n = numberFrom;
  return <>{blocks.map((b, i) => {
    if (typeof b === 'string') return <p key={i}><Rich>{b}</Rich></p>;
    if ('h' in b) return <h3 key={i}><Rich>{b.h}</Rich></h3>;
    if ('ul' in b) return <ul key={i}>{b.ul.map((x, j) => <li key={j}><Rich>{x}</Rich></li>)}</ul>;
    if ('rule' in b) return <p key={i} className="rule"><Rich>{b.rule}</Rich></p>;
    if ('fig' in b) return <Figure key={i} fig={b.fig} />;
    if ('tbl' in b) return <Table key={i} {...b.tbl} />;
    if ('ex' in b) return <Worked key={i} {...b} />;
    const from = n; n += b.q.length;
    return <div key={i} className="drill"><p className="tag">Mashq</p><ol start={from}>{b.q.map((q, j) => <li key={j} className="en"><Rich>{q[0]}</Rich></li>)}</ol></div>;
  })}</>;
}
