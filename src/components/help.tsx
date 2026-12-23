'use client';
import { useState } from 'react';
import { api, useAct } from './api';
import { Notice } from './question';
import { Rich } from './rich';
const BEFORE: [string, string][] = [['hint', 'Faqat ishora'], ['phrases', 'Kalit iboralar'], ['step', 'Birinchi qadam'], ['graph', "Grafikda ko‘rsat"]];
const AFTER: [string, string][] = [['simplify', 'Soddalashtir'], ['translate', 'Tarjima qil'], ['phrases', 'Kalit iboralar'], ['formula', 'Formulani izohla'], ['other', 'Boshqa usul'], ['graph', "Grafikda ko‘rsat"], ['quick', 'Tezkor usul'], ['mistake', 'Xatoim qayerda?'], ['full', "To‘liq yechim"], ['similar', "5 ta o‘xshash masala"]];
type R = { text: string; source: string; terms?: { id: string; term: string; uz: string }[]; graph?: string[]; testId?: string };
export function HelpPanel({ versionId, raw, answered = false, onUse }: { versionId: string; raw: string | null; answered?: boolean; onUse?: () => void }) {
  const a = useAct(), [r, setR] = useState<R | null>(null), [act, setAct] = useState('');
  return <details className="helpbox"><summary>Yordam</summary><div className="row">{(answered ? AFTER : BEFORE).map(([k, t]) => <button key={k} className={`chip ${act === k ? 'on' : ''}`} disabled={a.busy} onClick={() => { setAct(k); onUse?.(); void a.run(async () => setR(await api<R>('ai/help', { versionId, action: k, raw: raw ?? undefined }))); }}>{t}</button>)}</div>
    {!answered && <p className="small-note">To‘liq yechim javobingizdan keyin ochiladi. Yordam olingan savol alohida hisoblanadi.</p>}
    {r && <div className="hint"><p><Rich>{r.text}</Rich></p>{r.terms && <ul>{r.terms.map((t) => <li key={t.id}><b className="en">{t.term}</b>: {t.uz}</li>)}</ul>}{r.graph && <p><a href={`/akademiya/erkin?e=${encodeURIComponent(r.graph.join(';'))}`}>{r.graph.join(' ; ')}</a></p>}{r.testId && <a className="btn small" href={`/test/${r.testId}`}>Boshlash</a>}<small className="small-note">{r.source === 'ai' ? 'AI javobi: xato bo\'lishi mumkin, yechim bilan solishtiring' : 'Tayyor izoh'}</small></div>}<Notice error={a.error} /></details>;
}
