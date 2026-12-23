'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, useAct } from './api';
import { Notice } from './question';
import { Rich } from './rich';
import { Say, type Card } from './terms';
type Stats = { total: number; saved: number; fresh: number; learning: number; mastered: number; due: number; wrong: number };
export const MODE_UZ: [string, string][] = [['card', 'Kartochka'], ['en2uz', 'Inglizcha → o‘zbekcha'], ['uz2en', 'O‘zbekcha → inglizcha'], ['type', 'Inglizcha yozish'], ['listen', 'Tinglab topish'], ['formula', 'Formulani topish'], ['mix', 'Aralash'], ['wrong', 'Faqat xatolar'], ['timed', 'Vaqtga qarshi'], ['match', 'Juftlarni moslash']];
const LISTS: [string, string][] = [['all', 'Hammasi'], ['due', 'Bugun'], ['mine', "Lug‘atim"], ['starred', 'Yulduzchali'], ['new', 'Yangi'], ['wrong', 'Xato']];
export function FlashCard({ c, onRate, flip = false }: { c: Card; onRate?: (r: number) => void; flip?: boolean }) {
  const [open, setOpen] = useState(!flip), [star, setStar] = useState(!!c.my?.starred), [my, setMy] = useState(!!c.my), [rated, setRated] = useState(0), a = useAct();
  const rate = (r: number) => a.run(async () => { await api('cards/rate', { id: c.id, rating: r }); setRated(r); setMy(true); onRate?.(r); });
  return <article className="card vcard" data-card={c.id}><div className="row between" style={{ margin: 0 }}><h3 className="en" style={{ margin: 0 }}>{c.term}</h3><button className="star" aria-label="Yulduzcha qo‘yish" title="Yulduzcha qo‘yish" aria-pressed={star} onClick={() => a.run(async () => { await api('cards/star', { id: c.id, on: !star }); setStar(!star); setMy(true); })}>{star ? '★' : '☆'}</button></div>
    {open ? <><p><b>{c.uz}</b> <span className="small-note">({c.sense})</span></p><p className="en"><Rich>{c.formula}</Rich></p>
      <details><summary>Misolni ko‘rish</summary><p className="en"><Rich>{c.exampleEn}</Rich></p><p><Rich>{c.exampleUz}</Rich></p><p>Yechim: <Rich>{c.solution}</Rich></p><p className="hint">Xato: <Rich>{c.mistake}</Rich></p><p className="row">{c.lessonId && <a href={`/dars/${c.lessonId}`}>Tegishli dars</a>}<a href={`/lugat/mashq?ids=${c.id}&count=1&mode=type`}>Shu iborani mashq qilish</a></p></details></> : <button className="btn small ghost" onClick={() => setOpen(true)}>Ma’nosini ko‘rish</button>}
    {c.my && <p className="small-note">{c.my.due ? 'Bugun takrorlanadi' : c.my.dueOn ? `Keyingi: ${c.my.dueOn}` : ''}. Testda {c.my.correct} to‘g‘ri, {c.my.wrong} xato</p>}
    <div className="row"><Say text={c.say} quiet={!onRate} />{!my && <button className="btn small ghost" onClick={() => a.run(async () => { await api('cards/add', { id: c.id }); setMy(true); })}>Lug‘atimga qo‘shish</button>}{my && !onRate && <span className="small-note">Lug‘atimda bor</span>}</div>
    {onRate && <div className="conf"><span>Bu iborani bilasizmi?</span>{[[1, 'Bilmayman'], [2, 'Takrorlayman'], [3, 'Bilaman']].map(([r, t]) => <button key={r} className={rated === r ? 'on' : ''} aria-pressed={rated === r} onClick={() => rate(r as number)}>{t}</button>)}</div>}
    {rated === 3 && <p className="small-note">Belgilandi. O‘zlashtirilgan bo‘lishi uchun testda ham topish kerak.</p>}<Notice error={a.error} /></article>;
}
export function VocabHome({ topics, paid }: { topics: string[]; paid: boolean }) {
  const [f, setF] = useState({ list: 'all', topic: '', q: '' }), [d, setD] = useState<{ cards: Card[]; stats: Stats } | null>(null), [mode, setMode] = useState('mix'), [n, setN] = useState(24), a = useAct();
  const load = useCallback(() => a.run(async () => setD(await api('cards/list', f))), [f, a.run]);
  useEffect(() => { const t = setTimeout(() => void load(), f.q ? 250 : 0); return () => clearTimeout(t); }, [load, f.q]);
  const qs = new URLSearchParams({ ...(f.list !== 'all' ? { list: f.list } : {}), ...(f.topic ? { topic: f.topic } : {}), mode, count: '10' });
  const due = !!d?.stats.due;
  return <><section className="card study"><div><h2>{due ? `Bugun ${d.stats.due} ta iborani takrorlang` : 'Yangi iboralarni o‘rganing'}</h2><p className="small-note">{d ? `${d.stats.fresh} ta yangi, ${d.stats.learning} tasi o‘rganilmoqda, ${d.stats.mastered} tasi o‘zlashtirilgan` : 'Yuklanmoqda…'}</p></div>
      <div className="row"><a className="btn" href={`/lugat/mashq?list=${due ? 'due' : 'new'}&mode=card&count=10`}>Kartochkalarni ko‘rish</a></div></section>
    <section className="card"><h2>Test bilan tekshirish</h2><div className="row"><label className="pick">Mashq turi <select aria-label="Mashq rejimi" value={mode} onChange={(e) => setMode(e.target.value)}>{MODE_UZ.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label><a className="btn ghost" href={`/lugat/mashq?${qs}`}>10 ta tasodifiy savol</a></div></section>
    <h2>Barcha iboralar</h2><div className="row" role="group" aria-label="Ro‘yxat">{LISTS.map(([k, t]) => <button key={k} className={`chip ${f.list === k ? 'on' : ''}`} aria-pressed={f.list === k} onClick={() => setF({ ...f, list: k })}>{t}</button>)}</div>
      <div className="row"><input value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} placeholder="Qidirish: at least, kamida" aria-label="Lug‘atdan qidirish" /><select aria-label="Mavzu" value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })}><option value="">Barcha mavzular</option>{topics.map((t) => <option key={t}>{t}</option>)}</select><a href={`/pdf?tur=terminlar&list=${f.list}`}>PDF qilib olish</a></div>
    <Notice error={a.error} retry={load} />{!d && !a.error && <div className="skeleton" role="status" aria-label="Yuklanmoqda" />}
    {d && !d.cards.length && <p className="notice">{f.list === 'due' ? 'Bugun takrorlash kerak bo\'lgan karta yo\'q.' : 'Bu filtrda karta yo\'q.'}</p>}
    <div className="grid2">{d?.cards.slice(0, n).map((c) => <FlashCard key={c.id} c={c} />)}</div>{d && d.cards.length > n && <button className="btn ghost" onClick={() => setN(n + 24)}>Yana ko‘rsatish</button>}
    {!paid && d && <div className="notice"><p>Bepul namunada {d.stats.total} ta karta ochiq.</p><a className="btn small" href="/tarif">Butun lug‘at</a></div>}</>;
}
export function CardSession({ query }: { query: object }) {
  const [cs, setCs] = useState<Card[] | null>(null), [i, setI] = useState(0), a = useAct();
  const load = useCallback(() => a.run(async () => { const { count = 10, ...s } = query as { count?: number }; setCs((await api<{ cards: Card[] }>('cards/list', s)).cards.sort(() => Math.random() - 0.5).slice(0, count)); }), [a.run, query]);
  useEffect(() => { void load(); }, []); // eslint-disable-line
  if (!cs) return a.error ? <Notice error={a.error} retry={load} /> : <div className="skeleton" role="status" aria-label="Yuklanmoqda" />;
  if (!cs.length) return <p className="notice">Bu ro‘yxatda karta yo‘q. <a href="/lugat">Lug‘atga qaytish</a></p>;
  if (i >= cs.length) return <div className="notice ok"><p>{cs.length} ta karta ko‘rildi. Endi o‘zingizni tekshiring: faqat test natijasi bosqichni oshiradi.</p><a className="btn small" href={`/lugat/mashq?ids=${cs.map((c) => c.id).join(',')}&count=${cs.length}&mode=mix`}>Shu kartalardan test</a></div>;
  return <><p className="meta"><b>{i + 1} / {cs.length}</b></p><FlashCard key={cs[i].id} c={cs[i]} flip onRate={() => setTimeout(() => setI(i + 1), 250)} /></>;
}
