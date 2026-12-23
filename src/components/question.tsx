'use client';
import { useEffect, useRef, useState } from 'react';
import type { Explained, PublicQuestion } from '@/server/content';
import { validateSpr } from '@/lib/spr';
import { CAUSES, skillName } from '@/lib/domain';
import { api, useAct } from './api';
import { HelpPanel } from './help';
import { Figure, Rich } from './rich';
import { TermText } from './terms';

export function Notice({ error, retry }: { error: { message: string; code: string } | null; retry?: () => void }) {
  if (!error) return null;
  return <div className="notice bad" role="alert"><p>{error.message}</p>
    {error.code === 'PAYWALL' && <a className="btn small" href="/tarif">Tariflarni ko‘rish</a>}
    {error.code === 'NEED_ACCOUNT' && <a className="btn small" href="/kirish?tab=yangi&next=/tarif">Hisob ochish</a>}
    {retry && error.code !== 'PAYWALL' && <button className="btn small ghost" onClick={retry}>Qayta urinish</button>}</div>;
}
export function Passage({ q }: { q: PublicQuestion }) {
  return <>{q.passage && <div className="passage en">{q.passage.split('\n').map((l, i) => l ? <p key={i}>{l.replace(/_{3,}/g, '________')}</p> : null)}</div>}{q.figure && <Figure fig={q.figure} />}</>;
}
export function Choices({ q, raw, set, disabled, result, struck = [] }: { q: PublicQuestion; raw: string; set: (v: string) => void; disabled?: boolean; result?: Explained; struck?: string[] }) {
  if (q.type === 'SPR') {
    const err = raw && raw !== '?' ? validateSpr(raw) : null;
    return <div className="spr"><label htmlFor={`a-${q.id}`}>Javob (son)</label>
      <input id={`a-${q.id}`} className="en" inputMode="text" autoComplete="off" maxLength={12} value={raw === '?' ? '' : raw} disabled={disabled} onChange={(e) => set(e.target.value)} aria-invalid={!!err} aria-describedby={`h-${q.id}`} />
      <small id={`h-${q.id}`} className={err ? 'err' : ''}>{err ?? "Masalan: 7, -2.5, 3/4. Aralash son yozilmaydi."}</small></div>;
  }
  return <fieldset className="choices" disabled={disabled}><legend className="sr">Javob variantlari</legend>
    {q.choices.map((c) => {
      const cls = result ? (c.label === result.answer.label ? 'right' : c.label === raw ? 'wrong' : '') : c.label === raw ? 'on' : '';
      return <label key={c.label} className={`${cls} ${struck.includes(c.label) ? 'struck' : ''}`}>
        <input type="radio" name={`q-${q.id}`} value={c.label} checked={raw === c.label} onChange={() => set(c.label)} />
        <span className="k">{c.label}</span><span className="en t"><Rich>{c.text}</Rich>{result?.whys[c.label] && <small><Rich>{result.whys[c.label]}</Rich></small>}{result && c.label === result.answer.label && <small>To‘g‘ri javob</small>}</span></label>;
    })}</fieldset>;
}
export function Confidence({ value, set }: { value: number; set: (n: number) => void }) {
  return <div className="conf" role="radiogroup" aria-label="Ishonch darajasi"><span>Ishonchingiz:</span>
    {([[1, 'Taxmin'], [2, "O‘rtacha"], [3, 'Aniq']] as const).map(([n, t]) => <button type="button" key={n} role="radio" aria-checked={value === n} className={value === n ? 'on' : ''} onClick={() => set(n)}>{t}</button>)}</div>;
}
export type Checked = { correct: boolean; raw: string | null; first: boolean; q: Explained };
export function Explanation({ r }: { r: Checked }) {
  const [en, setEn] = useState(false);
  return <div className={`explain ${r.correct ? 'ok' : 'no'}`} aria-live="polite">
    <p className="verdict">{r.correct ? "To‘g‘ri" : r.raw ? `Noto‘g‘ri. Sizning javobingiz: ${r.raw}` : 'Javob berilmagan'}</p>
    {r.q.answer.values && !r.correct && <p>To‘g‘ri javob: <b className="en">{r.q.answer.values.join(' yoki ')}</b></p>}
    <p className={en ? 'en' : ''}><Rich>{en ? r.q.solutionEn : r.q.solutionUz}</Rich></p>
    <button className="link" onClick={() => setEn(!en)}>{en ? "O‘zbekcha izoh" : 'Inglizcha yechim'}</button>
  </div>;
}
// Bitta mashq savoli: javob → ishonch → tekshirish. Ishora va qadam faqat mashqda.
export function PracticeCard({ q, n, refId, initial, onDone, tutor = true, maxHints = 2, submit }: {
  q: PublicQuestion; n?: number; refId: string; initial?: Checked; onDone?: (c: Checked) => void; tutor?: boolean; maxHints?: number;
  submit?: (raw: string, confidence: number, timeMs: number) => Promise<Checked>;
}) {
  const [raw, setRaw] = useState(initial?.raw ?? '');
  const [conf, setConf] = useState(2);
  const [res, setRes] = useState<Checked | undefined>(initial);
  const [hints, setHints] = useState<string[]>([]);
  const act = useAct(), hint = useAct();
  const t0 = useRef(0);
  useEffect(() => { t0.current = Date.now(); }, []);
  const check = () => act.run(async () => {
    const ms = Date.now() - t0.current;
    const r = submit ? await submit(raw, conf, ms) : await api<Checked>('practice/check', { versionId: q.id, raw, confidence: conf, timeMs: ms, ref: refId });
    setRes(r); onDone?.(r);
  });
  return <article className="card q">
    {n && <p className="tag">{n}-savol</p>}
    <Passage q={q} /><p className="stem en"><TermText>{q.stem}</TermText></p>
    <Choices q={q} raw={raw} set={setRaw} disabled={!!res} result={res?.q} />
    {!res && <><Confidence value={conf} set={setConf} />
      <div className="row"><button className="btn" disabled={!raw || act.busy} onClick={check}>{act.busy ? 'Tekshirilmoqda…' : 'Tekshirish'}</button>
        {tutor && hints.length < maxHints && <button className="btn ghost" disabled={hint.busy} onClick={() => hint.run(async () => { const h = await api<{ text: string }>('tutor', { versionId: q.id, level: hints.length + 1 }); setHints([...hints, h.text]); })}>{hints.length ? 'Birinchi qadam' : 'Ishora'}</button>}</div>
      {hints.map((h, i) => <p key={i} className="hint"><b>{i ? 'Qadam' : 'Ishora'}:</b> <Rich>{h}</Rich></p>)}
      <Notice error={act.error ?? hint.error} retry={act.error && act.error.code !== 'SPR_FORMAT' ? check : undefined} /></>}
    {res && <><Explanation r={res} />{!submit && <HelpPanel versionId={q.id} raw={res.raw} answered />}</>}
  </article>;
}
type ErrRow = { id: string; source: string; raw: string | null; cause: string | null; stage: number; dueAt: string; resolved: boolean; skillCode: string; q: Explained };
export function ErrorCard({ e, now }: { e: ErrRow; now: number }) {
  const [cause, setCause] = useState(e.cause);
  const [again, setAgain] = useState<{ question: PublicQuestion; isNew: boolean; due: boolean } | null>(null);
  const [next, setNext] = useState<{ days: number | null; resolved: boolean } | null>(null);
  const a = useAct(), g = useAct();
  const days = Math.ceil((new Date(e.dueAt).getTime() - now) / 86400000);
  const src = ({ diagnostika: 'Diagnostika', sinov: 'Sinov' } as Record<string, string>)[e.source] ?? 'Mashq';
  return <article className="card err-card" data-testid="error-card">
    <p className="meta"><b>{skillName(e.skillCode)}</b><span>{src}</span><span className={!e.resolved && days <= 0 ? 'due' : ''}>{e.resolved ? "O‘zlashtirildi" : days <= 0 ? 'Bugun takrorlang' : `${days} kundan keyin takrorlash`}</span></p>
    <details><summary className="en"><Rich>{e.q.stem}</Rich></summary><Passage q={e.q} /><Choices q={e.q} raw={e.raw ?? ''} set={() => {}} disabled result={e.q} /><Explanation r={{ correct: false, raw: e.raw, first: false, q: e.q }} /></details>
    <div className="causes" role="group" aria-label="Xato sababi"><span>Nega xato bo‘ldi?</span>{CAUSES.map(([k, t]) => <button key={k} aria-pressed={cause === k} className={cause === k ? 'on' : ''} disabled={a.busy} onClick={() => a.run(async () => { await api('errors/cause', { id: e.id, cause: k }); setCause(k); })}>{t}</button>)}</div>
    <Notice error={a.error} />
    {!again && !e.resolved && <button className="btn small" disabled={g.busy || !cause} onClick={() => g.run(async () => setAgain(await api('review/question', { id: e.id })))}>{cause ? "O‘xshash savolni ishlash" : 'Avval sababini belgilang'}</button>}
    <Notice error={g.error} />
    {again && <><p className="small-note">{again.isNew ? "Yangi o‘xshash savol" : "Bu savolni avval ko‘rgansiz: shu ko‘nikmada yangi savollar tugagan"}{again.due ? '' : ". Muddati hali kelmagan, to‘g‘ri javob jadvalni o‘zgartirmaydi"}.</p>
      <PracticeCard q={again.question} refId="" tutor={false} submit={async (raw, confidence, timeMs) => {
        const r = await api<{ correct: boolean; q: Explained; next: { days: number | null; resolved: boolean } }>('review/answer', { id: e.id, versionId: again.question.id, raw, confidence, timeMs });
        setNext(r.next); return { ...r, raw, first: true };
      }} />
      {next && <p className="rule">{next.resolved ? "Bu xato to‘rt marta takrorlandi va yopildi." : next.days ? `Keyingi takrorlash: ${next.days} kundan keyin.` : "Yaxshi. Belgilangan kuni yana bir marta tekshiramiz."}</p>}</>}
  </article>;
}
