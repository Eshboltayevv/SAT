'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PublicQuestion } from '@/server/content';
import { api, useAct } from './api';
import { Choices, Confidence, Notice, Passage, PracticeCard, type Checked } from './question';
import { Rich } from './rich';

type Diag = { id: string; status: string; extra: boolean; questions: PublicQuestion[]; saved: Record<string, { raw: string | null; confidence: number | null }> };
export function Diagnostic({ track }: { track?: 'MATH' }) {
  const [d, setD] = useState<Diag | null>(null);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<Diag['saved']>({});
  const load = useAct(), save = useAct();
  const t0 = useRef(0);
  const open = useCallback((restart = false) => load.run(async () => {
    const s = await api<Diag>('diag/start', { restart, track });
    setD(s); setAns(s.saved); const k = s.questions.findIndex((q) => !s.saved[q.id]?.raw); setI(k < 0 ? s.questions.length - 1 : k); t0.current = Date.now();
  }), [load.run, track]); // eslint-disable-line
  useEffect(() => { void open(); }, [open]);
  if (!d) return load.error ? <Notice error={load.error} retry={() => open()} /> : <div className="skeleton" role="status" aria-label="Yuklanmoqda" />;
  if (d.status === 'DONE') return <div className="card"><h2 style={{ marginTop: 0 }}>Diagnostika tugagan</h2><p>Natija va rejangiz saqlangan.</p><div className="row"><a className="btn" href="/diagnostika/natija">Natijani ko‘rish</a><button className="btn ghost" onClick={() => open(true)}>Qaytadan topshirish</button></div></div>;
  const q = d.questions[i], a = ans[q.id] ?? { raw: '', confidence: 2 };
  const go = (raw: string) => save.run(async () => {
    const confidence = raw === '?' ? null : a.confidence ?? 2;
    await api('diag/save', { versionId: q.id, raw, confidence, timeMs: Date.now() - t0.current });
    setAns({ ...ans, [q.id]: { raw, confidence } }); t0.current = Date.now();
    if (i + 1 < d.questions.length) { setI(i + 1); window.scrollTo(0, 0); } else { await api('diag/submit', {}); location.href = '/diagnostika/natija'; }
  });
  return <div><div className="row between"><b>{i + 1} / {d.questions.length}</b><span className="small-note">{q.section === 'MATH' ? 'Math' : 'Reading and Writing'}. Vaqt cheklanmagan</span></div>
    <div className="bar"><i style={{ width: `${(i / d.questions.length) * 100}%` }} /></div>
    <article className="card q" key={q.id}><Passage q={q} /><p className="stem en"><Rich>{q.stem}</Rich></p>
      <Choices q={q} raw={a.raw ?? ''} set={(raw) => setAns({ ...ans, [q.id]: { ...a, raw } })} />
      <Confidence value={a.confidence ?? 2} set={(confidence) => setAns({ ...ans, [q.id]: { ...a, confidence } })} />
      <div className="row"><button className="btn" disabled={!a.raw || a.raw === '?' || save.busy} onClick={() => go(a.raw!)}>{i + 1 < d.questions.length ? 'Keyingi savol' : 'Yakunlash'}</button><button className="btn ghost" disabled={save.busy} onClick={() => go('?')}>Bilmayman</button>{i > 0 && <button className="link" onClick={() => setI(i - 1)}>Oldingi savol</button>}</div>
      <Notice error={save.error} /></article></div>;
}
type Qs = PublicQuestion[];
export function LessonPractice({ lessonId, guided, indep, final }: { lessonId: string; guided: Qs; indep: Qs; final: Qs }) {
  const [state, setState] = useState<Record<string, Checked> | null>(null);
  const [fin, setFin] = useState<{ correct: number; total: number; passed: boolean } | null>(null);
  const load = useAct(), end = useAct();
  const open = useCallback(() => load.run(async () => setState((await api<{ state: Record<string, Checked> }>('lesson/open', { lessonId })).state)), [lessonId, load.run]);
  useEffect(() => { void open(); }, [open]);
  if (!state) return load.error ? <Notice error={load.error} retry={open} /> : <div className="skeleton" role="status" aria-label="Yuklanmoqda" />;
  const set = (qs: Qs, from: number, hints: number) => qs.map((q, k) => <PracticeCard key={q.id} q={q} n={from + k} refId={lessonId} initial={state[q.id]} tutor={hints > 0} maxHints={hints} onDone={(c) => setState((s) => ({ ...s, [q.id]: c }))} />);
  const left = [...indep, ...final].filter((q) => !state[q.id]).length;
  return <><h2>Birga ishlaymiz</h2><p>Uch savol. Qiynalsangiz avval ishorani, keyin birinchi qadamni oching.</p>{set(guided, 1, 2)}
    <h2 id="mustaqil">Mustaqil</h2><p>Besh savol. Endi faqat bitta ishora bor: avval o‘zingiz urinib ko‘ring.</p>{set(indep, guided.length + 1, 1)}
    <h2>Yakuniy tekshiruv</h2><p>Ikki savol, ishorasiz.</p>{set(final, guided.length + indep.length + 1, 0)}
    {fin ? <div className={`notice ${fin.passed ? 'ok' : ''}`} role="status"><p><b>{fin.correct} / {fin.total}</b>. {fin.passed ? "Bu to‘plamda 80 foizdan oshdingiz. Ko‘nikma egallangan deb hisoblanishi uchun yana bitta yangi to‘plamda shunday natija kerak." : "80 foizga yetmadi. Xatolar daftarida har bir xatoning sababini belgilang, ertaga o‘xshash savol beramiz."}</p><div className="row"><a className="btn small" href="/xatolar">Xatolar daftari</a><a className="btn small ghost" href="/bugun">Bugungi reja</a></div></div>
      : <div className="row"><button className="btn" disabled={left > 0 || end.busy} onClick={() => end.run(async () => setFin(await api('lesson/finish', { lessonId })))}>{left ? `Darsni yakunlash uchun ${left} savol qoldi` : 'Darsni yakunlash'}</button></div>}
    <Notice error={end.error} /></>;
}
export function MixedPractice({ skills, initialSkill }: { skills: [string, string][]; initialSkill: string }) {
  const [f, setF] = useState({ skill: initialSkill, section: '', difficulty: 0 });
  const [set, setSet] = useState<{ ref: string; questions: Qs; paid: boolean } | null>(null);
  const [n, setN] = useState(0);
  const [done, setDone] = useState<{ correct: number; total: number } | null>(null);
  const a = useAct();
  const start = () => a.run(async () => { setDone(null); setN(0); setSet(await api('practice/set', { skill: f.skill || undefined, section: f.section || undefined, difficulty: f.difficulty || undefined })); });
  return <><div className="row">
    <label>Bo‘lim <select value={f.section} onChange={(e) => setF({ ...f, section: e.target.value, skill: '' })}><option value="">Ikkalasi</option><option value="MATH">Math</option><option value="RW">Reading and Writing</option></select></label>
    <label>Ko‘nikma <select value={f.skill} onChange={(e) => setF({ ...f, skill: e.target.value })}><option value="">Hammasi</option>{skills.filter(([c]) => !f.section || c.startsWith(f.section === 'MATH' ? 'M' : 'R')).map(([c, t]) => <option key={c} value={c}>{t}</option>)}</select></label>
    <label>Qiyinlik <select value={f.difficulty} onChange={(e) => setF({ ...f, difficulty: Number(e.target.value) })}><option value={0}>Aralash</option><option value={1}>Oson</option><option value={2}>O‘rtacha</option><option value={3}>Qiyin</option></select></label>
    <button className="btn" disabled={a.busy} onClick={start}>{set ? 'Yangi to‘plam' : 'Boshlash'}</button></div><Notice error={a.error} retry={start} />
    {set && !set.questions.length && <div className="notice"><p>Bu filtrga mos savol yo‘q. {set.paid ? "Boshqa ko‘nikma yoki qiyinlikni tanlang." : "Bepul tarifda ikki darsning savollari ochiq. Boshqa filtr tanlang yoki tariflarni ko‘ring."}</p><a className="btn small" href="/tarif">Tariflar</a></div>}
    {set?.questions.map((q, i) => <PracticeCard key={set.ref + q.id} q={q} n={i + 1} refId={set.ref} onDone={() => setN((x) => x + 1)} />)}
    {set && set.questions.length > 0 && (done ? <p className="notice ok" role="status">Natija: {done.correct} / {done.total}. Xato javoblar <a href="/xatolar">xatolar daftari</a>da.</p> : <button className="btn" disabled={n < set.questions.length || a.busy} onClick={() => a.run(async () => setDone(await api('practice/finish', { ref: set.ref })))}>To‘plamni yakunlash</button>)}</>;
}
