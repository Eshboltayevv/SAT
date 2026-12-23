'use client';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { api, useAct } from './api';
import { Icon } from './icons';
export type NavItem = [href: string, title: string, icon: string];
// Asosiy 5 ish menyuda, qolgan hammasi izohi bilan "Barcha bo‘limlar" sahifasida
export function Shell({ main, group, children }: { main: NavItem[]; group: NavItem[]; children: ReactNode }) {
  const p = usePathname(), at = (x: string) => { const h = x.split('?')[0]; return p === h || p.startsWith(h + '/') || (h === '/kurs' && p.startsWith('/dars/')); };
  if (p === '/' || p === '/kirish') return <main className="solo"><div className="wrap">{children}</div></main>;
  const A = ({ x }: { x: NavItem }) => <a href={x[0]} aria-current={at(x[0]) ? 'page' : undefined}><Icon n={x[2]} /><span>{x[1]}</span></a>;
  const all: NavItem = ['/bolimlar', 'Barcha bo‘limlar', 'hamma'], more = ![...main, ...group].some((x) => at(x[0]));
  return <><div className="shell"><nav className="side" aria-label="Asosiy">{main.map((x) => <A key={x[0]} x={x} />)}<hr /><A x={all} />{group.length > 0 && <><p>Dars berish</p>{group.map((x) => <A key={x[0]} x={x} />)}</>}</nav><main><div className="wrap">{children}</div></main></div>
    <nav className="tabs" aria-label="Mobil menyu">{main.slice(0, 4).map((x) => <A key={x[0]} x={x} />)}<a href="/bolimlar" aria-current={more || at('/sinov') || group.some((x) => at(x[0])) ? 'page' : undefined}><Icon n="hamma" /><span>Yana</span></a></nav></>;
}
export function TrackSwitch({ track }: { track: string }) { const a = useAct(); return <label className="track"><span>Fan:</span><select aria-label="Qaysi fanga tayyorlanyapsiz" value={track} disabled={a.busy} onChange={(e) => a.run(async () => { await api('track/set', { track: e.target.value }); location.reload(); })}><option value="MATH">Matematika</option><option value="ENGLISH">Ingliz tili</option><option value="COMPLETE">Ikkala fan</option></select></label>; }
