'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { findTerms } from '@/lib/srs';
import { api, useAct } from './api';
import { Notice } from './question';
import { Rich } from './rich';
export type Card = { id: string; term: string; uz: string; sense: string; formula: string; say: string; exampleEn: string; exampleUz: string; solution: string; mistake: string; topic: string; lessonId: string | null; isFree: boolean; my: { starred: boolean; stage: number; dueOn: string | null; due: boolean; selfRating: number | null; correct: number; wrong: number; lastOk: boolean | null } | null };
let cache: Promise<Card[]> | null = null;
export const cards = () => (cache ??= api<{ cards: Card[] }>('cards/list', {}).then((r) => r.cards).catch(() => { cache = null; return []; }));
const Ctx = createContext<((used: Card) => void) | null>(null);
export const TermUse = ({ onUse, children }: { onUse: (c: Card) => void; children: ReactNode }) => <Ctx.Provider value={onUse}>{children}</Ctx.Provider>;

export function voice(): SpeechSynthesisVoice | null { if (typeof speechSynthesis === 'undefined') return null; return speechSynthesis.getVoices().find((v) => v.lang.startsWith('en')) ?? null; }
export function speak(text: string) { const v = voice(); if (!v) return false; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 0.9; speechSynthesis.speak(u); return true; }
export function useVoice() { const [ok, setOk] = useState<boolean | null>(null); useEffect(() => { const f = () => setOk(!!voice()); f(); const t = setTimeout(f, 800); if (typeof speechSynthesis !== 'undefined') speechSynthesis.onvoiceschanged = f; return () => clearTimeout(t); }, []); return ok; }
export function Say({ text, quiet }: { text: string; quiet?: boolean }) { const ok = useVoice(); return ok === false ? quiet ? null : <small className="small-note">Brauzerda inglizcha ovoz yo‘q</small> : <button className="btn small ghost" onClick={() => speak(text)} aria-label={`Talaffuz: ${text}`}>Tinglash</button>; }

// Matndagi lug‘at iboralari bosiladigan bo‘ladi: eng uzun moslik birinchi
export function TermText({ children }: { children: string }) {
  const [cs, setCs] = useState<Card[]>([]), [open, setOpen] = useState<Card | null>(null), use = useContext(Ctx);
  useEffect(() => { void cards().then(setCs); }, []);
  const hits = findTerms(children, cs); const out: ReactNode[] = []; let p = 0;
  hits.forEach((h, i) => { out.push(<Rich key={`t${i}`}>{children.slice(p, h.from)}</Rich>, <button key={i} type="button" className="term" onClick={(e) => { e.preventDefault(); setOpen(open?.id === h.card.id ? null : h.card); use?.(h.card); }}>{children.slice(h.from, h.to)}</button>); p = h.to; });
  return <>{out}<Rich>{children.slice(p)}</Rich>{open && <TermPop c={open} close={() => setOpen(null)} />}</>;
}
export function TermPop({ c, close }: { c: Card; close: () => void }) {
  const a = useAct(), [done, setDone] = useState(!!c.my);
  return <span className="pop" role="dialog" aria-label={c.term}><span className="row between" style={{ margin: 0 }}><b className="en">{c.term}</b><button type="button" className="link" onClick={close}>Yopish</button></span>
    <span>{c.uz}. <Rich>{c.formula}</Rich></span><span className="en small-note"><Rich>{c.exampleEn}</Rich></span><span className="small-note"><Rich>{c.exampleUz}</Rich></span>
    <span className="row"><button type="button" className="btn small" disabled={done || a.busy} onClick={() => a.run(async () => { await api('cards/add', { id: c.id }); c.my ??= { starred: false, stage: 0, dueOn: null, due: true, selfRating: null, correct: 0, wrong: 0, lastOk: null }; setDone(true); })}>{done ? "Lug‘atimda bor" : "Lug‘atimga qo‘shish"}</button><Say text={c.say} /></span><Notice error={a.error} /></span>;
}
