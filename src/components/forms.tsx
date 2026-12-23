'use client';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { api, useAct } from './api';
import { Notice } from './question';

export function Visit() {
  useEffect(() => { try { if (sessionStorage.getItem('v')) return; sessionStorage.setItem('v', '1'); } catch { return; }
    api('track', { name: 'visit', utm: Object.fromEntries(new URLSearchParams(location.search)) }).catch(() => {}); }, []);
  return null;
}
export function Act({ path, body, then, children, cls = 'btn', confirm }: { path: string; body?: object; then?: string; children: ReactNode; cls?: string; confirm?: string }) {
  const a = useAct();
  const [sure, setSure] = useState(!confirm);
  const go = () => { if (!sure) return setSure(true); void a.run(async () => { const r = await api<Record<string, string>>(path, body ?? {}); if (then) location.href = then.replace(/\{(\w+)\}/g, (_, k) => r[k] ?? ''); else location.reload(); }); };
  return <><button className={cls} disabled={a.busy} onClick={go}>{a.busy ? 'Kuting…' : sure && confirm ? confirm : children}</button><Notice error={a.error} retry={go} /></>;
}
const val = (f: FormData, k: string) => String(f.get(k) ?? '');
export function Entry({ tab: t0, next }: { tab: string; next: string }) {
  const [tab, setTab] = useState(t0);
  const [minor, setMinor] = useState(false);
  const a = useAct();
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget); void a.run(async () => {
    const base = { email: val(f, 'email'), password: val(f, 'password') };
    if (tab === 'yangi') await api('auth/register', { ...base, name: val(f, 'name'), isMinor: minor, guardianOk: f.get('guardian') === 'on', terms: f.get('terms') === 'on' });
    else await api('auth/login', base);
    location.href = next;
  }); };
  return <><div className="row"><button className={`chip ${tab === 'kirish' ? 'on' : ''}`} onClick={() => setTab('kirish')}>Kirish</button><button className={`chip ${tab === 'yangi' ? 'on' : ''}`} onClick={() => setTab('yangi')}>Yangi hisob</button></div>
    <form className="form" onSubmit={submit}>
      {tab === 'yangi' && <label>Ism<input name="name" required maxLength={80} autoComplete="given-name" /></label>}
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Parol<input name="password" type="password" required minLength={8} autoComplete={tab === 'yangi' ? 'new-password' : 'current-password'} /></label>
      {tab === 'yangi' && <><label className="chk"><input type="checkbox" checked={minor} onChange={(e) => setMinor(e.target.checked)} />18 yoshga to‘lmaganman</label>
        {minor && <label className="chk"><input type="checkbox" name="guardian" required />Ota-onam yoki vasiyim hisob ochishimga rozi</label>}
        <label className="chk"><input type="checkbox" name="terms" required /><span><a href="/shartlar">Shartlar va maxfiylik qoidalari</a>ga roziman</span></label></>}
      <button className="btn" disabled={a.busy}>{a.busy ? 'Kuting…' : tab === 'yangi' ? 'Hisob ochish' : 'Kirish'}</button><Notice error={a.error} />
    </form></>;
}
export function ProfileForm({ name, examDate, dailyMinutes, qualification, staff }: { name: string; examDate: string; dailyMinutes: number; qualification: string; staff: boolean }) {
  const a = useAct(); const [ok, setOk] = useState(false);
  return <form className="form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); setOk(false); void a.run(async () => { await api('profile', { name: val(f, 'name'), examDate: val(f, 'examDate') || null, dailyMinutes: Number(f.get('dailyMinutes')), qualification: val(f, 'qualification') }); setOk(true); }); }}>
    <label>Ism<input name="name" defaultValue={name} maxLength={80} /></label>
    <label>Imtihon sanasi (bilsangiz)<input name="examDate" type="date" defaultValue={examDate} /></label>
    <label>Kuniga necha daqiqa o‘qiysiz?<select name="dailyMinutes" defaultValue={dailyMinutes}><option value={15}>15 daqiqa</option><option value={30}>30 daqiqa</option><option value={60}>60 daqiqa</option><option value={90}>90 daqiqa</option></select></label>
    {staff && <label>Malakangiz<input name="qualification" defaultValue={qualification} placeholder="Matematika o‘qituvchisi, 8 yil" /></label>}
    <button className="btn" disabled={a.busy}>Saqlash</button><Notice error={a.error} />{ok && <p className="notice ok" role="status">Saqlandi. Reja yangilandi.</p>}</form>;
}
export function ParentShare({ active }: { active: boolean }) {
  const a = useAct(); const [ok, setOk] = useState(false), [url, setUrl] = useState('');
  return <div><label className="row"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /> Ota-onam darslar, natijalar va xato sabablari sonini ko‘rishiga roziman</label>
    <div className="row"><button className="btn small" disabled={!ok || a.busy} onClick={() => a.run(async () => setUrl(location.origin + (await api<{ path: string }>('profile/parent', { consent: true })).path))}>Havola yaratish</button>
      {(active || url) && <Act path="profile/parent" body={{ revoke: true }} cls="btn small ghost">Ruxsatni bekor qilish</Act>}</div>
    {url && <p className="rule" style={{ overflowWrap: 'anywhere' }}>Havola 90 kun ishlaydi va faqat hozir ko‘rinadi: <a href={url}>{url}</a></p>}<Notice error={a.error} /></div>;
}
export function DeleteAccount() {
  const a = useAct(); const [t, setT] = useState('');
  return <div><p>Hisob, javoblar va reja butunlay o‘chadi, uni qaytarib bo‘lmaydi. To‘lov yozuvi shaxsingizsiz saqlanadi.</p><div className="row"><input aria-label="Tasdiqlash matni" placeholder={"O‘CHIRISH deb yozing"} value={t} onChange={(e) => setT(e.target.value)} /><button className="btn danger" disabled={!t || a.busy} onClick={() => a.run(async () => { await api('profile/delete', { confirm: t }); location.href = '/'; })}>Hisobni o‘chirish</button></div><Notice error={a.error} /></div>;
}
type Imp = { count: number; errors: number; written: number; issues: { id: string; level: string; text: string }[] };
export function ImportForm({ sample }: { sample: string }) {
  const a = useAct(); const [text, setText] = useState(''), [r, setR] = useState<Imp | null>(null);
  const go = (commit: boolean) => a.run(async () => setR(await api<Imp>('admin/import', { text, commit })));
  return <div><textarea aria-label="CSV yoki JSON" rows={8} style={{ width: '100%', fontFamily: 'monospace', fontSize: 14 }} value={text} onChange={(e) => { setText(e.target.value); setR(null); }} placeholder="CSV yoki JSON matnini qo‘ying" />
    <div className="row"><input type="file" accept=".csv,.json" aria-label="Fayl tanlash" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { setText(await f.text()); setR(null); } }} /><button className="btn small ghost" onClick={() => setText(sample)}>Namuna qo‘yish</button><button className="btn small" disabled={!text || a.busy} onClick={() => go(false)}>Tekshirish</button><button className="btn small" disabled={!r || r.errors > 0 || a.busy} onClick={() => go(true)}>Qoralama sifatida yozish</button></div>
    <Notice error={a.error} />{r && <div className={`notice ${r.errors ? 'bad' : 'ok'}`} role="status"><p>{r.count} savol, {r.errors} xato{r.written ? `, ${r.written} tasi yozildi` : ''}.</p><ul>{r.issues.slice(0, 30).map((i, k) => <li key={k}>{i.id}: {i.text} ({i.level})</li>)}</ul></div>}</div>;
}
export function ReviewForm({ kind, id }: { kind: string; id: string }) {
  const a = useAct(); const [human, setHuman] = useState(false), [note, setNote] = useState('');
  const go = (decision: string) => a.run(async () => { await api('admin/review', { kind, id, decision, human, note }); location.reload(); });
  return <div><label className="row"><input type="checkbox" checked={human} onChange={(e) => setHuman(e.target.checked)} /> Men mutaxassisman, savol, kalit va izohlarni o‘zim tekshirdim</label><div className="row"><input aria-label="Izoh" placeholder="Izoh" value={note} onChange={(e) => setNote(e.target.value)} /><button className="btn small" disabled={a.busy} onClick={() => go('approve')}>Keyingi bosqichga</button><button className="btn small ghost" disabled={a.busy} onClick={() => go('reject')}>Qaytarish</button></div><Notice error={a.error} /></div>;
}
export function LinkForm() {
  const a = useAct();
  return <form className="row" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); void a.run(async () => { await api('admin/link', { teacher: val(f, 't'), student: val(f, 's') }); location.reload(); }); }}><input name="t" type="email" required aria-label="O‘qituvchi emaili" placeholder="o‘qituvchi emaili" /><input name="s" type="email" required aria-label="O‘quvchi emaili" placeholder="o‘quvchi emaili" /><button className="btn small">Biriktirish</button><Notice error={a.error} /></form>;
}
export function ExtraButton() { return <Act path="diag/extra" then="/diagnostika">Qo‘shimcha 5 savol</Act>; }
// Faqat DEMO_LOGIN=1 da: tekshiruvchi parol yozmasdan uch rolni ko‘radi
export function DemoLogin({ pw }: { pw: string }) {
  const a = useAct();
  return <div className="demo-login"><p><b>Saytni sinab ko‘ryapsizmi?</b> Tayyor hisob bilan kiring:</p><div className="row">{[['oquvchi', 'O‘quvchi', '/bugun'], ['ustoz', 'O‘qituvchi', '/guruhlar'], ['admin', 'Administrator', '/admin']].map(([e, t, to]) => <button key={e} className="chip" disabled={a.busy} onClick={() => a.run(async () => { await api('auth/login', { email: `${e}@demo.uz`, password: pw }); location.href = to; })}>{t}</button>)}</div><Notice error={a.error} /></div>;
}
