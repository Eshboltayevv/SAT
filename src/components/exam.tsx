'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PublicQuestion } from '@/server/content';
import { api, ApiFail } from './api';
import { Calculator } from './calculator';
import { Choices, Notice } from './question';
import { Figure, Rich } from './rich';

type Ans = { raw: string | null; flagged: boolean; rev: number; timeMs: number; mid?: string; dirty?: boolean };
type State = { status: string; now: number; step: number; steps: number; section: 'MATH' | 'RW' | 'BREAK'; stage: number; startedAt: number; deadlineAt: number; warnSeconds: number; questions: PublicQuestion[]; saved: Record<string, Ans> };
type SaveRes = { results: Record<string, { state: 'saved' | 'conflict' | 'late'; rev: number; raw: string | null; flagged: boolean }>; late: boolean; now: number };
const store = { get: (k: string) => { try { return JSON.parse(localStorage.getItem(k) ?? 'null'); } catch { return null; } }, set: (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* xotira yopiq: server navbati ishlayveradi */ } } };
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function ExamRunner({ id }: { id: string }) {
  const [st, setSt] = useState<State | null>(null);
  const [ans, setAnsState] = useState<Record<string, Ans>>({});
  const ref = useRef<Record<string, Ans>>({}); // eng yangi javoblar, navbat shu yerdan yuboriladi
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(0);
  const [hide, setHide] = useState(false), [calc, setCalc] = useState(false), [sheet, setSheet] = useState(false), [review, setReview] = useState(false), [zoom, setZoom] = useState(1), [strike, setStrike] = useState(false);
  const [struck, setStruck] = useState<Record<string, string[]>>({});
  const [hl, setHl] = useState<Record<string, [number, number][]>>({});
  const [sync, setSync] = useState<'ok' | 'saving' | 'off'>('ok');
  const [note, setNote] = useState(''), [err, setErr] = useState<ApiFail | null>(null), [ending, setEnding] = useState(false);
  const offset = useRef(0), busy = useRef(false), stRef = useRef<State | null>(null);
  const key = st ? `zx:${id}:${st.step}` : '';

  const setAns = useCallback((a: Record<string, Ans>) => { ref.current = a; setAnsState(a); const s = stRef.current; if (s) store.set(`zx:${id}:${s.step}`, a); }, [id]);
  const adopt = useCallback((s: State) => {
    if (s.status === 'DONE') { location.replace(`/hisobot/${id}`); return; }
    offset.current = s.now - Date.now();
    const moved = stRef.current?.step !== s.step;
    stRef.current = s; setSt(s); setLeft(Math.max(0, Math.ceil((s.deadlineAt - s.now) / 1000)));
    if (moved) {
      const local = store.get(`zx:${id}:${s.step}`) as Record<string, Ans> | null;
      const merged: Record<string, Ans> = { ...s.saved };
      for (const [k, v] of Object.entries(local ?? {})) if (v.dirty) merged[k] = v; // yuborilmay qolgan javoblar
      ref.current = merged; setAnsState(merged);
      const ui = store.get(`zu:${id}:${s.step}`); setStruck(ui?.struck ?? {}); setHl(ui?.hl ?? {});
      setI(0); setReview(false); setEnding(false); setCalc(false); setSheet(false); window.scrollTo(0, 0);
    }
  }, [id]);
  const load = useCallback(async () => { try { adopt(await api<State>(`exam/state?id=${id}`)); setErr(null); setSync('ok'); } catch (e) { if ((e as ApiFail).code === 'OFFLINE' && stRef.current) setSync('off'); else setErr(e as ApiFail); } }, [adopt, id]);
  useEffect(() => { void load(); }, [load]);

  const flush = useCallback(async (): Promise<boolean> => {
    const s = stRef.current;
    if (!s || busy.current) return !Object.values(ref.current).some((a) => a.dirty);
    const items = Object.entries(ref.current).filter(([, a]) => a.dirty).map(([versionId, a]) => ({ versionId, raw: a.raw, flagged: a.flagged, timeMs: a.timeMs, baseRev: a.rev, mid: a.mid! }));
    if (!items.length) return true;
    busy.current = true; setSync('saving');
    try {
      const r = await api<SaveRes>('exam/save', { attemptId: id, step: s.step, items });
      const next = { ...ref.current };
      for (const it of items) {
        const x = r.results[it.versionId], cur = next[it.versionId];
        const newer = cur.mid !== it.mid; // yuborish paytida yana o‘zgardi
        if (x.state === 'conflict') { next[it.versionId] = { ...cur, raw: x.raw, flagged: x.flagged, rev: x.rev, dirty: false }; setNote("An answer changed in another window. The saved version is shown."); }
        else next[it.versionId] = newer ? { ...cur, rev: x.rev } : { ...cur, rev: x.rev, dirty: false };
      }
      setAns(next); setSync('ok');
      if (r.late) await load();
      return !Object.values(ref.current).some((a) => a.dirty);
    } catch (e) { const f = e as ApiFail; if (f.code === 'OFFLINE' || f.status >= 500) setSync('off'); else setErr(f); return false; } finally { busy.current = false; }
  }, [id, load, setAns]);
  useEffect(() => { const t = setInterval(() => void flush(), 1500); const on = () => void flush(); addEventListener('online', on); return () => { clearInterval(t); removeEventListener('online', on); }; }, [flush]);

  const submit = useCallback(async () => {
    const s = stRef.current; if (!s) return;
    setEnding(true); setErr(null);
    for (let k = 0; k < 20 && busy.current; k++) await new Promise((r) => setTimeout(r, 100));
    setAns(Object.fromEntries(Object.entries(ref.current).map(([k, a]) => [k, a.dirty ? a : { ...a, dirty: true, mid: `t${Date.now()}${k}`.slice(0, 60) }]))); // sarflangan vaqtni ham yuborish
    if (!(await flush()) && !navigator.onLine) { setEnding(false); setSync('off'); return; }
    try { adopt(await api<State>('exam/submit', { attemptId: id, step: s.step })); } catch (e) { setEnding(false); if ((e as ApiFail).code === 'OFFLINE') setSync('off'); else setErr(e as ApiFail); }
  }, [adopt, flush, id, setAns]);
  const auto = useRef(-1), qRef = useRef<string | null>(null);
  useEffect(() => { const t = setInterval(() => {
    const s = stRef.current; if (!s) return;
    const l = Math.max(0, Math.ceil((s.deadlineAt - (Date.now() + offset.current)) / 1000)); setLeft(l);
    const q = qRef.current; if (q && document.visibilityState === 'visible') { const a = ref.current[q] ?? { raw: null, flagged: false, rev: 0, timeMs: 0 }; ref.current = { ...ref.current, [q]: { ...a, timeMs: a.timeMs + 1000 } }; }
    if (l === 0 && auto.current !== s.step && navigator.onLine) { auto.current = s.step; void submit().then(() => { if (stRef.current?.step === s.step) auto.current = -1; }); }
  }, 1000); return () => clearInterval(t); }, [submit]);

  const q = st?.questions[i];
  useEffect(() => { qRef.current = review ? null : q?.id ?? null; }, [q?.id, review]);
  const edit = (p: Partial<Ans>) => { if (!q || left === 0) return; const a = ref.current[q.id] ?? { raw: null, flagged: false, rev: 0, timeMs: 0 }; setAns({ ...ref.current, [q.id]: { ...a, ...p, mid: crypto.randomUUID?.() ?? String(Math.random()), dirty: true } }); setNote(''); };
  const saveUi = (s: typeof struck, h: typeof hl) => { setStruck(s); setHl(h); store.set(`zu:${id}:${st!.step}`, { struck: s, hl: h }); };
  const highlight = () => {
    const sel = getSelection(), root = document.getElementById('passage-text'); if (!sel?.rangeCount || !root || !q || sel.isCollapsed || !root.contains(sel.anchorNode) || !root.contains(sel.focusNode)) { setNote('Select some text in the passage first.'); return; }
    const r = sel.getRangeAt(0), pre = document.createRange(); pre.selectNodeContents(root); pre.setEnd(r.startContainer, r.startOffset);
    const a = pre.toString().length, b = a + r.toString().length;
    const all = [...(hl[q.id] ?? []), [a, b] as [number, number]].sort((x, y) => x[0] - y[0]).reduce<[number, number][]>((o, x) => { const l = o.at(-1); if (l && x[0] <= l[1]) l[1] = Math.max(l[1], x[1]); else o.push([...x]); return o; }, []);
    saveUi(struck, { ...hl, [q.id]: all }); sel.removeAllRanges(); setNote('');
  };
  const passage = useMemo(() => {
    if (!q?.passage) return null;
    const t = q.passage.replace(/_{3,}/g, '________'), out = []; let p = 0;
    for (const [a, b] of hl[q.id] ?? []) { out.push(t.slice(p, a), <mark key={a}>{t.slice(a, b)}</mark>); p = b; }
    return [...out, t.slice(p)];
  }, [q, hl]);
  if (!st) return <main><div className="wrap narrow">{err ? <Notice error={err} retry={load} /> : <div className="skeleton" role="status" aria-label="Loading" />}</div></main>;
  const low = left <= st.warnSeconds && st.section !== 'BREAK';
  const nameOf = st.section === 'MATH' ? 'Math' : 'Reading and Writing';
  if (st.section === 'BREAK') return <main lang="en"><div className="wrap narrow"><h1>Break</h1><p className="score" role="timer">{mmss(left)}</p><p className="lead">The Math section starts when the break ends. You can start earlier.</p><button className="btn" disabled={ending} onClick={submit}>Start Math</button><Notice error={err} retry={submit} />{sync === 'off' && <p className="sync off">Offline. The break timer keeps running.</p>}</div></main>;
  const a = q ? ans[q.id] : undefined, answered = st.questions.filter((x) => ans[x.id]?.raw).length;
  const grid = <div className="nav-grid" role="group" aria-label="Questions">{st.questions.map((x, k) => <button key={x.id} aria-label={`Question ${k + 1}${ans[x.id]?.raw ? ', answered' : ', unanswered'}${ans[x.id]?.flagged ? ', marked' : ''}`} aria-current={k === i && !review ? 'true' : undefined} className={`${ans[x.id]?.raw ? 'done' : ''} ${k === i && !review ? 'cur' : ''} ${ans[x.id]?.flagged ? 'fl' : ''}`} onClick={() => { setI(k); setReview(false); }}>{k + 1}</button>)}</div>;
  return <div className={`exam ${calc ? 'with-calc' : ''}`} lang="en" style={{ fontSize: `${zoom}em` }}>
    <div className="ebar"><b>{nameOf}, Module {st.stage}</b><span className={`time ${low ? 'low' : ''}`} role="timer" aria-label="Time left">{hide && !low ? '•••' : mmss(left)}</span><button className="link" onClick={() => setHide(!hide)}>{hide ? 'Show timer' : 'Hide timer'}</button><span className="sp" />
      <button className="link" aria-label="Smaller text" onClick={() => setZoom(Math.max(0.85, zoom - 0.15))}>A−</button><button className="link" aria-label="Larger text" onClick={() => setZoom(Math.min(1.75, zoom + 0.15))}>A+</button>
      {st.section === 'MATH' && <><button className="btn small ghost" aria-pressed={calc} onClick={() => setCalc(!calc)}>Calculator</button><button className="btn small ghost" aria-pressed={sheet} onClick={() => setSheet(!sheet)}>Reference</button></>}
      <span className={`sync ${sync === 'off' ? 'off' : ''}`} role="status">{sync === 'ok' ? 'Saved' : sync === 'saving' ? 'Saving…' : 'Offline: answers are kept on this device, the timer keeps running'}</span></div>
    {low && left > 0 && <div className="warn5" role="alert">{st.warnSeconds === 300 ? '5 minutes' : `${Math.round(st.warnSeconds / 60)} minute`} or less remaining</div>}
    {note && <div className="warn5" role="status">{note}</div>}<Notice error={err} retry={load} />
    {review || !q ? <div className="ebody one"><div><h1>Check your work</h1><p>{answered} of {st.questions.length} answered. When you finish this module, you cannot return to it.</p>{grid}<div className="row" style={{ marginTop: 24 }}><button className="btn" disabled={ending} onClick={submit}>{ending ? 'Submitting…' : 'Finish module'}</button><button className="btn ghost" onClick={() => setReview(false)}>Back to questions</button></div></div></div>
      : <div className={`ebody ${q.passage || q.figure ? 'split' : 'one'}`}>
        {(q.passage || q.figure) && <div>{q.passage && <><div id="passage-text" className="en" style={{ whiteSpace: 'pre-line' }}>{passage}</div><div className="row"><button className="btn small ghost" onMouseDown={(e) => e.preventDefault()} onClick={highlight}>Highlight</button>{!!hl[q.id]?.length && <button className="link" onClick={() => saveUi(struck, { ...hl, [q.id]: [] })}>Clear highlights</button>}</div></>}{q.figure && <Figure fig={q.figure} />}</div>}
        <div>{sheet && <div className="refsheet en"><Rich>{'Circle: $A = \\pi r^2$, $C = 2\\pi r$. Rectangle: $A = lw$. Triangle: $A = \\frac{1}{2}bh$. Right triangle: $c^2 = a^2 + b^2$. Special right triangles: $x, x\\sqrt{3}, 2x$ and $s, s, s\\sqrt{2}$. Box: $V = lwh$. Cylinder: $V = \\pi r^2 h$. Sphere: $V = \\frac{4}{3}\\pi r^3$. Cone: $V = \\frac{1}{3}\\pi r^2 h$. Pyramid: $V = \\frac{1}{3}lwh$. A circle has 360 degrees, or $2\\pi$ radians. The angles of a triangle add up to 180 degrees.'}</Rich></div>}
          <div className="row between" style={{ marginTop: 0 }}><b>Question {i + 1}</b><button className="btn small ghost" aria-pressed={!!a?.flagged} onClick={() => edit({ flagged: !a?.flagged })}>{a?.flagged ? 'Marked for review' : 'Mark for review'}</button></div>
          <p className="stem en"><Rich>{q.stem}</Rich></p>
          <Choices q={q} raw={a?.raw ?? ''} set={(raw) => edit({ raw: raw || null })} disabled={left === 0} struck={struck[q.id]} />
          {q.type === 'MC' && <div className="strikes"><button className="link" aria-pressed={strike} onClick={() => setStrike(!strike)}>Cross out choices</button>{strike && q.choices.map((c) => { const on = struck[q.id]?.includes(c.label); return <button key={c.label} className={`chip ${on ? 'on' : ''}`} aria-pressed={!!on} aria-label={`Cross out ${c.label}`} onClick={() => saveUi({ ...struck, [q.id]: on ? struck[q.id].filter((l) => l !== c.label) : [...(struck[q.id] ?? []), c.label] }, hl)}>{c.label}</button>; })}{a?.raw && <button className="link" onClick={() => edit({ raw: null })}>Clear answer</button>}</div>}
        </div></div>}
    {calc && <Calculator close={() => setCalc(false)} />}
    <div className="efoot">{grid}<div className="row" style={{ margin: 0 }}><button className="btn small ghost" disabled={i === 0 && !review} onClick={() => review ? setReview(false) : setI(i - 1)}>Back</button><button className="btn small" disabled={review} onClick={() => i + 1 < st.questions.length ? setI(i + 1) : setReview(true)}>Next</button></div></div>
  </div>;
}
