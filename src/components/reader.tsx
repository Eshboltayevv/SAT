'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, useAct } from './api';
import { Notice } from './question';
import { cards, TermPop, type Card } from './terms';
import { findTerms } from '@/lib/srs';
type Note = { id: string; blockId: string; kind: string; quote: string; text: string; edition: string; orphan: boolean };
// Server chizgan bloklar ustida ishlaydi: joy, belgi, izoh, xatcho‘p va terminlar
export function Reader({ bookId, state, children, edition, total }: { bookId: string; edition: string; total: number; state: { blockId: string | null; sections: string[]; percent: number; notes: Note[] }; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null), [notes, setNotes] = useState(state.notes), [secs, setSecs] = useState(state.sections), [draft, setDraft] = useState<{ blockId: string; quote: string } | null>(null), [text, setText] = useState(''), [term, setTerm] = useState<Card | null>(null), a = useAct();
  const last = useRef(state.blockId);
  useEffect(() => {
    const el = root.current!, bl = [...el.querySelectorAll<HTMLElement>('[data-b]')];
    if (state.blockId && !location.hash) document.querySelector(`[data-b="${state.blockId}"]`)?.scrollIntoView({ block: 'center' });
    let t: ReturnType<typeof setTimeout>; const io = new IntersectionObserver((es) => { const v = es.find((e) => e.isIntersecting); if (!v) return; const id = (v.target as HTMLElement).dataset.b!; clearTimeout(t); t = setTimeout(() => { if (id !== last.current) { last.current = id; api('book/place', { bookId, blockId: id }).catch(() => {}); } }, 700); }, { rootMargin: '-30% 0px -55% 0px' }); bl.forEach((b) => io.observe(b)); return () => { io.disconnect(); clearTimeout(t); };
  }, [bookId, state.blockId]);
  useEffect(() => { for (const el of root.current!.querySelectorAll<HTMLElement>('[data-b]')) { const n = notes.filter((x) => x.blockId === el.dataset.b); el.classList.toggle('has-hl', n.some((x) => x.kind === 'HIGHLIGHT')); el.classList.toggle('has-note', n.some((x) => x.kind === 'NOTE')); el.classList.toggle('has-bm', n.some((x) => x.kind === 'BOOKMARK')); } }, [notes]);
  const blockOf = (n: Node | null) => (n instanceof Element ? n : n?.parentElement)?.closest<HTMLElement>('[data-b]') ?? null;
  const onUp = async (e: React.MouseEvent) => {
    const sel = getSelection(), q = sel?.toString().trim() ?? '', b = blockOf(sel?.anchorNode ?? null); if (q.length > 1 && b) { setDraft({ blockId: b.dataset.b!, quote: q.slice(0, 600) }); return; }
    const el = (e.target as Element).closest('b, td, p, li'); if (!el || (e.target as Element).closest('a,button,summary')) return; const cs = await cards(), pt = document.caretRangeFromPoint?.(e.clientX, e.clientY), tx = pt?.startContainer.textContent ?? '', off = pt?.startOffset ?? 0, hit = findTerms(tx, cs).find((h) => off >= h.from && off <= h.to); setTerm(hit?.card ?? null);
  };
  const add = useCallback((kind: string, d: { blockId: string; quote: string }, t = '') => a.run(async () => { const r = await api<{ id: string }>('book/note', { bookId, kind, ...d, text: t }); setNotes((n) => [...n, { id: r.id, kind, ...d, text: t, edition, orphan: false }]); setDraft(null); setText(''); getSelection()?.removeAllRanges(); }), [a.run, bookId, edition]);
  const mark = (sec: string) => a.run(async () => { await api('book/place', { bookId, section: sec }); setSecs([...new Set([...secs, sec])]); });
  return <div><p className="meta"><b>O‘qilgan: {Math.round((secs.length / total) * 100)}%</b>{state.blockId && <span>Oxirgi joyingizdan ochildi</span>}</p>
    {notes.length > 0 && <details className="card"><summary>Belgi va izohlarim ({notes.length})</summary><ul>{notes.map((n) => <li key={n.id}>{n.orphan ? <span className="due">Eski nashr ({n.edition}): </span> : <a href="#" onClick={(e) => { e.preventDefault(); document.querySelector(`[data-b="${n.blockId}"]`)?.scrollIntoView({ block: 'center' }); }}>{{ HIGHLIGHT: 'Belgi', NOTE: 'Izoh', BOOKMARK: "Xatcho‘p" }[n.kind]}</a>} {n.quote && <q>{n.quote.slice(0, 140)}</q>} {n.text} <button className="link" onClick={() => a.run(async () => { await api('book/note/delete', { id: n.id }); setNotes(notes.filter((x) => x.id !== n.id)); })}>O‘chirish</button></li>)}</ul></details>}
    <div ref={root} onMouseUp={onUp} onClick={(e) => { const s = (e.target as HTMLElement).closest<HTMLElement>('[data-read]'); if (s) void mark(s.dataset.read!); }}>{children}</div>
    {(draft || term) && <div className="dock">{term && !draft ? <TermPop c={term} close={() => setTerm(null)} /> : draft && <><q>{draft.quote.slice(0, 120)}</q><div className="row"><button className="btn small" onClick={() => add('HIGHLIGHT', draft)}>Belgilash</button><button className="btn small ghost" onClick={() => add('BOOKMARK', draft)}>Xatcho‘p</button><input aria-label="Izoh" placeholder="Shaxsiy izoh" value={text} onChange={(e) => setText(e.target.value)} /><button className="btn small ghost" disabled={!text} onClick={() => add('NOTE', draft, text)}>Izoh qoldirish</button><button className="link" onClick={() => setDraft(null)}>Yopish</button></div></>}<Notice error={a.error} /></div>}
    <p className="sr" role="status">{secs.length} ta bob o‘qilgan deb belgilandi</p></div>;
}
