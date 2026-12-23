'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { TestView } from '@/server/tests';
import { CAUSES } from '@/lib/domain';
import { api, ApiFail, useAct } from './api';
import { Choices, Confidence, Explanation, Notice, Passage } from './question';
import { Rich } from './rich';
import { Say, speak, TermText, TermUse, useVoice } from './terms';
import { HelpPanel } from './help';
import { FlashCard } from './vocab';
type It = TestView['items'][number];
const mm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
export function TestStarter({ body }: { body: object }) {
  const a = useAct(), once = useRef(false);
  const go = useCallback((accept = false) => a.run(async () => { const r = await api<{ id: string }>('test/new', { ...body, accept }); location.replace(`/test/${r.id}`); }), [a.run, body]);
  useEffect(() => { if (once.current) return; once.current = true; void go(); }, [go]);
  if (a.error?.code === 'SHORTAGE') return <div className="notice" role="alert"><p>{a.error.message}.</p><div className="row"><button className="btn small" onClick={() => go(true)}>{a.error.available} ta bilan boshlash</button><a className="btn small ghost" href="/test">Filtrni o‘zgartirish</a></div></div>;
  if (a.error?.code === 'EMPTY') return <div className="notice"><p>Bu filtrga mos savol yo‘q. Avval dars o‘ting yoki boshqa ro‘yxatni tanlang.</p><div className="row"><a className="btn small" href="/kurs">Darslar</a><a className="btn small ghost" href="/lugat">Lug‘at</a></div></div>;
  return a.error ? <Notice error={a.error} retry={() => go()} /> : <div className="skeleton" role="status" aria-label="Test tayyorlanmoqda" />;
}
export function Player({ id }: { id: string }) {
  const [t, setT] = useState<TestView | null>(null), [i, setI] = useState(0), [raw, setRaw] = useState(''), [conf, setConf] = useState(2), [flag, setFlag] = useState(false), [left, setLeft] = useState<number | null>(null), [pair, setPair] = useState<Record<number, string>>({});
  const a = useAct(), helped = useRef(false), t0 = useRef(0), skew = useRef(0), pend = useRef<object | null>(null), ended = useRef(false), hasVoice = useVoice();
  const put = useCallback((v: TestView) => { skew.current = v.now - Date.now(); setT(v); }, []);
  const go = useCallback((v: TestView, k: number) => { const it = v.items[k]; setI(k); setRaw(it?.my?.raw && it.my.raw !== 'NOAUDIO' ? it.my.raw : ''); setFlag(!!it?.my?.flagged); setConf(2); helped.current = false; t0.current = Date.now(); }, []);
  const load = useCallback(() => a.run(async () => {
    let v = await api<TestView>('test/get', { id });
    try { const p = JSON.parse(localStorage.getItem(`zt:${id}`) ?? 'null'); if (p && v.status === 'OPEN') v = await api<TestView>('test/answer', p); localStorage.removeItem(`zt:${id}`); } catch { /* keyin qayta yuboriladi */ }
    put(v); const k = v.items.findIndex((x) => !x.my); go(v, k < 0 ? v.items.length - 1 : k);
  }), [a.run, id, put, go]);
  useEffect(() => { void load(); }, [load]);
  const finish = useCallback(() => a.run(async () => { put(await api('test/finish', { id })); scrollTo(0, 0); }), [a.run, id, put]);
  useEffect(() => { if (!t?.deadlineAt || t.status !== 'OPEN') return; const f = () => { const l = Math.max(0, Math.ceil((t.deadlineAt! - Date.now() - skew.current) / 1000)); setLeft(l); if (!l && !ended.current) { ended.current = true; void finish(); } }; f(); const x = setInterval(f, 500); return () => clearInterval(x); }, [t, finish]);
  const send = useCallback((body: object) => a.run(async () => {
    pend.current = body; try { localStorage.setItem(`zt:${id}`, JSON.stringify(body)); } catch { /* xotira yopiq */ }
    try { const v = await api<TestView>('test/answer', body); pend.current = null; localStorage.removeItem(`zt:${id}`); put(v); return v; }
    catch (e) { if ((e as ApiFail).code !== 'OFFLINE') { pend.current = null; localStorage.removeItem(`zt:${id}`); } throw e; }
  }), [a.run, id, put]);
  useEffect(() => { const f = () => { if (pend.current) void send(pend.current); }; addEventListener('online', f); return () => removeEventListener('online', f); }, [send]);
  if (!t) return a.error ? <Notice error={a.error} retry={load} /> : <div className="skeleton" role="status" aria-label="Yuklanmoqda" />;
  if (t.status === 'DONE') return <Result t={t} put={put} />;
  const it = t.items[i], body = (r: string | null) => ({ id, idx: i, raw: r, timeMs: Date.now() - t0.current, confidence: conf, helped: helped.current, flagged: flag, mid: crypto.randomUUID?.() ?? `${Date.now()}${Math.random()}` });
  const instant = t.reveal === 'now' && !t.assigned, next = async (v: TestView) => { if (i + 1 < v.items.length) go(v, i + 1); else await finish(); };
  const answer = async (r: string | null) => { const v = await send(body(r)); if (v && (!instant || r === null || r === 'NOAUDIO')) await next(v); };
  const group = it.kind === 'c' && it.group !== undefined ? (t.items.filter((x) => x.kind === 'c' && x.group === it.group) as Extract<It, { kind: 'c' }>[]) : null;
  const total = t.items.length > t.count ? t.items.length : t.count;
  return <TermUse onUse={() => { helped.current = true; }}><div className="row between"><b>{i + 1} / {total}</b>{left !== null && <span role="timer" className={left < 20 ? 'due' : ''}>{mm(left)}</span>}</div><div className="bar"><i style={{ width: `${(t.items.filter((x) => x.my).length / total) * 100}%` }} /></div>
    {group && !group[0].my ? <Match items={group} pair={pair} setPair={setPair} busy={a.busy} done={async () => { let v: TestView | undefined; for (const g of group) v = await send({ ...body(pair[g.idx]), idx: g.idx }); if (v) { const k = v.items.findIndex((x) => !x.my); if (k < 0) await finish(); else go(v, k); } }} />
      : <article className="card q" key={i}>{it.kind === 'c' && it.repeat && <p className="tag">Xato qilingan ibora qaytdi. Bu hisobga kirmaydi</p>}
        {it.kind === 'q' ? <><Passage q={it.q} /><p className="stem en">{t.assigned ? <Rich>{it.q.stem}</Rich> : <TermText>{it.q.stem}</TermText>}</p><Choices q={it.key && 'q' in it.key ? it.key.q! : it.q} raw={raw} set={setRaw} disabled={!!it.my && instant} result={it.key && 'q' in it.key ? it.key.q : undefined} /></>
          : <CardQ it={it as Extract<It, { kind: 'c' }>} raw={raw} set={setRaw} hasVoice={hasVoice} />}
        {it.my && instant ? <>{it.key && ('q' in it.key ? <Explanation r={{ correct: it.my.correct === true, raw: it.my.raw, first: false, q: it.key.q! }} /> : <CardKey it={it as Extract<It, { kind: 'c' }>} />)}{it.kind === 'q' && <HelpPanel versionId={it.q.id} raw={it.key && 'q' in it.key ? it.key.rawId ?? null : null} answered />}<button className="btn" autoFocus onClick={() => next(t)}>{i + 1 < t.items.length ? 'Keyingi' : 'Yakunlash'}</button></>
          : <>{it.kind === 'q' && !t.assigned && <Confidence value={conf} set={setConf} />}<div className="row"><button className="btn" disabled={!raw || a.busy} onClick={() => answer(raw)}>{instant ? 'Tekshirish' : i + 1 < t.items.length ? 'Saqlab, keyingisi' : 'Saqlab, yakunlash'}</button>
            {it.kind === 'c' && it.m === 'listen' && hasVoice === false ? <button className="btn ghost" onClick={() => answer('NOAUDIO')}>Ovozsiz o‘tkazish</button> : <button className="btn ghost" disabled={a.busy} onClick={() => answer(null)}>Bo‘sh qoldirish</button>}{it.kind === 'q' && <button className="link" aria-pressed={flag} onClick={() => setFlag(!flag)}>{flag ? 'Belgilangan' : 'Belgilab qo\'yish'}</button>}{!instant && i > 0 && <button className="link" onClick={() => go(t, i - 1)}>Oldingi</button>}</div>
            {it.kind === 'q' && !t.assigned && <HelpPanel versionId={it.q.id} raw={null} onUse={() => { helped.current = true; }} />}</>}</article>}
    {a.error && <Notice error={a.error} retry={() => (pend.current ? send(pend.current) : load())} />}
    <button className="link" onClick={() => finish()}>Testni hozir yakunlash</button></TermUse>;
}
function CardQ({ it, raw, set, hasVoice }: { it: Extract<It, { kind: 'c' }>; raw: string; set: (s: string) => void; hasVoice: boolean | null }) {
  const spoken = useRef(false); useEffect(() => { if (it.m === 'listen' && hasVoice && !spoken.current) { spoken.current = true; speak(it.say ?? ''); } }, [it, hasVoice]);
  const right = it.key && 'card' in it.key ? it.key.card!.answer : null, ask = { en2uz: "Ma’nosi qaysi?", uz2en: 'Inglizcha qaysi ibora?', type: 'Inglizcha yozing', listen: "Eshitganingizning ma’nosi qaysi?", formula: 'Qaysi yozuv mos?' }[it.m];
  return <><p className="tag">{ask}</p>{it.m === 'listen' ? (hasVoice === false ? <p className="notice">Bu brauzerda inglizcha ovoz topilmadi. Savolni o‘tkazsangiz, baholanmaydi.</p> : <Say text={it.say ?? ''} />) : <p className={`stem ${it.m === 'en2uz' || it.m === 'formula' ? 'en' : ''}`} style={{ fontSize: '1.25rem' }}>{it.prompt}{it.note && <small className="small-note"> (<Rich>{it.note}</Rich>)</small>}</p>}
    {it.m === 'type' ? <div className="spr"><label htmlFor="ty">Javobingiz</label><input id="ty" style={{ width: '100%' }} className="en" autoComplete="off" autoCapitalize="off" spellCheck={false} value={raw} disabled={!!it.my} onChange={(e) => set(e.target.value)} /></div>
      : <fieldset className="choices" disabled={!!it.my}><legend className="sr">Variantlar</legend>{it.options.map((o, k) => <label key={o.id} className={right ? (o.id === right ? 'right' : o.id === raw ? 'wrong' : '') : raw === o.id ? 'on' : ''}><input type="radio" name="c" checked={raw === o.id} onChange={() => set(o.id)} /><span className="k">{'ABCD'[k]}</span><span className={`t ${it.m === 'uz2en' ? 'en' : ''}`}><Rich>{o.text}</Rich></span></label>)}</fieldset>}</>;
}
function CardKey({ it }: { it: Extract<It, { kind: 'c' }> }) { const k = it.key && 'card' in it.key ? it.key.card : null; if (!k) return null; return <div className={`explain ${it.my?.correct ? 'ok' : it.my?.correct === false ? 'no' : ''}`} aria-live="polite"><p className="verdict">{it.my?.correct ? "To‘g‘ri" : it.my?.correct === false ? "Noto‘g‘ri" : 'Baholanmadi'}</p><p><b className="en">{k.term}</b>: {k.uz}. <Rich>{k.formula}</Rich></p><p className="en"><Rich>{k.exampleEn}</Rich></p><p>Yechim: <Rich>{k.solution}</Rich></p><p>Tipik xato: <Rich>{k.mistake}</Rich></p></div>; }
function Match({ items, pair, setPair, done, busy }: { items: Extract<It, { kind: 'c' }>[]; pair: Record<number, string>; setPair: (p: Record<number, string>) => void; done: () => void; busy: boolean }) {
  const ready = items.every((x) => pair[x.idx]);
  return <article className="card"><p className="tag">Har iboraga ma’nosini tanlang</p>{items.map((x) => <label key={x.idx} className="row between"><b className="en">{x.prompt}</b><select value={pair[x.idx] ?? ''} onChange={(e) => setPair({ ...pair, [x.idx]: e.target.value })}><option value="">Tanlang</option>{items[0].options.map((o) => <option key={o.id} value={o.id} disabled={Object.entries(pair).some(([k, v]) => v === o.id && Number(k) !== x.idx && items.some((q) => q.idx === Number(k)))}>{o.text}</option>)}</select></label>)}<button className="btn" disabled={!ready || busy} onClick={done}>Tekshirish</button></article>;
}
function Result({ t, put }: { t: TestView; put: (t: TestView) => void }) {
  const r = t.result!, a = useAct(), [msg, setMsg] = useState(''), open = (p: string, b: object, to: (x: { id: string; token: string }) => string) => a.run(async () => { location.href = to(await api(p, b)); });
  const wrong = t.items.filter((i) => i.my?.correct === false && !(i.kind === 'c' && i.repeat));
  return <><h1>{r.correct === null ? 'Javoblaringiz qabul qilindi' : `${r.total} tadan ${r.correct} tasi to‘g‘ri`}</h1><p className="meta"><span>{t.title}</span>{r.wrong !== null && <span>Xato: {r.wrong}</span>}<span>Bo‘sh: {r.blank}</span><span>Vaqt: {mm(Math.round(r.timeMs / 1000))}</span><span>Yordam bilan: {r.helped}</span>{r.noAudio > 0 && <span>Ovozsiz o‘tkazilgan: {r.noAudio}</span>}{t.isLate && <span className="due">Kechikkan</span>}</p>
    {!t.revealed && <p className="notice">{t.contestEnds ? `Javoblar va reyting musobaqa tugagach ochiladi: ${t.contestEnds.slice(0, 10)}.` : 'Yechimlarni o\'qituvchi belgilagan vaqtda ko\'rasiz.'}</p>}
    {t.revealed && <div className="row">{wrong.length > 0 && <><button className="btn" onClick={() => open('test/follow', { id: t.id, kind: 'wrong' }, (x) => `/test/${x.id}`)}>Xatolarimni qayta ishlash ({wrong.length})</button><button className="btn ghost" onClick={() => open('test/follow', { id: t.id, kind: 'similar' }, (x) => `/test/${x.id}`)}>O‘xshash yangi savollar</button></>}
      <button className="btn ghost" onClick={() => a.run(async () => { const x = await api<{ added: number; found: number }>('test/terms', { id: t.id }); setMsg(x.found ? `${x.found} ta termin topildi, ${x.added} tasi yangi qo‘shildi.` : 'Bu testda lug\'at iborasi topilmadi.'); })}>Terminlarni saqlash</button>
      {t.source === 'VOCAB' && wrong.length > 0 && <button className="btn ghost" onClick={() => open('pdf/terms', { scope: { ids: wrong.map((w) => (w.key && 'card' in w.key ? w.key.card!.answer : '')) }, title: 'Xato qilgan terminlarim' }, (x) => `/pdf/${x.token}`)}>Xato terminlar PDF</button>}<button className="btn ghost" onClick={() => open('pdf/test', { id: t.id }, (x) => `/pdf/${x.token}`)}>PDF chiqarish</button></div>}
    {msg && <p className="notice ok" role="status">{msg}</p>}<Notice error={a.error} />
    {t.source === 'VOCAB' && t.revealed && <p className="small-note">Xato terminlar ertaga <a href="/lugat">Lug‘at</a>da qaytadi. To‘g‘ri topilganlari 1, 3, 7, 14, 30 kunlik jadvalga o‘tadi.</p>}
    {t.items.map((i) => <details className="card" key={i.idx} open={i.my?.correct === false && t.items.length <= 10}><summary><b>{i.idx + 1}.</b> {!t.revealed ? (i.my?.raw ? 'Javob berilgan' : "Bo‘sh") : i.my?.correct ? "To‘g‘ri" : i.my?.correct === false ? "Noto‘g‘ri" : "Bo‘sh"} <span className="en"><Rich>{i.kind === 'q' ? i.q.stem : i.prompt || (i.say ?? '')}</Rich></span></summary>
      {i.key && ('q' in i.key ? <><Passage q={i.key.q!} /><Choices q={i.key.q!} raw={i.my?.raw ?? ''} set={() => {}} disabled result={i.key.q} /><Explanation r={{ correct: i.my?.correct === true, raw: i.my?.raw ?? null, first: false, q: i.key.q! }} />{!t.assigned && <HelpPanel versionId={i.key.q!.id} raw={i.key.rawId ?? null} answered />}</> : i.kind === 'c' && <CardKey it={i} />)}
      {i.my?.correct === false && t.revealed && <div className="causes"><span>Nega?</span>{CAUSES.map(([k, l]) => <button key={k} className={i.my!.cause === k ? 'on' : ''} aria-pressed={i.my!.cause === k} onClick={() => a.run(async () => { await api('test/cause', { id: t.id, idx: i.idx, cause: k }); put({ ...t, items: t.items.map((x) => (x.idx === i.idx ? { ...x, my: { ...x.my!, cause: k } } : x)) } as TestView); })}>{l}</button>)}</div>}</details>)}
    <div className="row"><a className="btn ghost" href="/bugun">Bugungi reja</a><a className="btn ghost" href={t.source === 'VOCAB' ? '/lugat' : '/test'}>{t.source === 'VOCAB' ? "Lug‘at" : 'Yangi test'}</a></div></>;
}
export { FlashCard };
