import type { Block, Handbook } from '../../content/blocks';
import { Blocks, Rich } from './rich';
const count = (bs: Block[]) => bs.reduce((n, b) => n + (typeof b === 'object' && 'q' in b ? b.q.length : 0), 0);
export const chapterStarts = (b: Handbook) => b.chapters.map((_, i) => 1 + b.chapters.slice(0, i).reduce((n, c) => n + count(c.blocks), 0));
export function HandbookBody({ b }: { b: Handbook }) {
  const from = chapterStarts(b);
  return <>{b.chapters.map((c, i) => <section key={i} className="chapter" id={`bob-${i + 1}`}><h2>{i + 1}. {c.title}</h2><Blocks blocks={c.blocks} numberFrom={from[i]} /></section>)}
    <section className="chapter" id="javoblar"><h2>Javoblar</h2>{b.chapters.map((c, i) => count(c.blocks) > 0 && <div key={i}><h3>{c.title}</h3><ol className="answers" start={from[i]}>{c.blocks.flatMap((x) => (typeof x === 'object' && 'q' in x ? x.q : [])).map((q, j) => <li key={j}><Rich>{q[1]}</Rich></li>)}</ol></div>)}</section></>;
}
