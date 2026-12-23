'use client';
import { useEffect, useRef, useState } from 'react';
import { compile, type Compiled } from '@/lib/calc';
const COLORS = ['#1B6FC2', '#C2571B', '#17805B'];
export function Calculator({ close, start = [], points = [], inline = false }: { close?: () => void; start?: string[]; points?: [number, number][]; inline?: boolean }) {
  const [ex, setEx] = useState([0, 1, 2].map((i) => start[i] ?? ''));
  const [view, setView] = useState({ x: 0, y: 0, s: 10 }); // markaz va yarim kenglik
  const cv = useRef<HTMLCanvasElement>(null);
  const parsed = ex.map((e): { f?: Compiled; value?: string; error?: string } => {
    if (!e.trim()) return {};
    try { const f = compile(e); const v = f(0); return { f, value: /x/.test(e.replace(/exp/g, '')) ? undefined : `= ${Number(v.toPrecision(10))}` }; } catch (er) { return { error: (er as Error).message }; }
  });
  useEffect(() => {
    const c = cv.current!, g = c.getContext('2d')!, W = c.width, H = c.height, { x, y, s } = view;
    const px = (v: number) => ((v - x) / s) * (W / 2) + W / 2, py = (v: number) => H / 2 - ((v - y) / s) * (W / 2);
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.font = '20px sans-serif';
    const step = [1, 2, 5, 10].map((k) => k * 10 ** Math.floor(Math.log10(s / 5))).find((k) => s / k <= 6) ?? s / 5;
    for (let v = Math.ceil((x - s) / step) * step; v <= x + s; v += step) { g.strokeStyle = Math.abs(v) < step / 2 ? '#12305C' : '#DCE8F2'; g.beginPath(); g.moveTo(px(v), 0); g.lineTo(px(v), H); g.stroke(); g.fillStyle = '#4A6078'; if (Math.abs(v) > step / 2) g.fillText(String(Number(v.toPrecision(4))), px(v) + 3, Math.min(H - 6, Math.max(20, py(0) + 20))); }
    const hy = (s * H) / W;
    for (let v = Math.ceil((y - hy) / step) * step; v <= y + hy; v += step) { g.strokeStyle = Math.abs(v) < step / 2 ? '#12305C' : '#DCE8F2'; g.beginPath(); g.moveTo(0, py(v)); g.lineTo(W, py(v)); g.stroke(); g.fillStyle = '#4A6078'; if (Math.abs(v) > step / 2) g.fillText(String(Number(v.toPrecision(4))), Math.min(W - 60, Math.max(4, px(0) + 4)), py(v) - 4); }
    g.lineWidth = 3;
    parsed.forEach((p, i) => { if (!p.f) return; g.strokeStyle = COLORS[i]; g.beginPath(); let up = true, last = 0;
      for (let k = 0; k <= W; k++) { const v = p.f(x + ((k - W / 2) / (W / 2)) * s), q = py(v); if (!Number.isFinite(q) || Math.abs(q) > 1e5) { up = true; continue; } if (up || Math.abs(q - last) > H * 2) g.moveTo(k, q); else g.lineTo(k, q); up = false; last = q; } g.stroke(); });
    g.lineWidth = 1; g.fillStyle = '#0b2140'; for (const [a, b] of points) { g.beginPath(); g.arc(px(a), py(b), 7, 0, 7); g.fill(); }
  });
  const cross = inline && parsed[0].f && parsed[1].f && !parsed[0].value ? meet(parsed[0].f, parsed[1].f) : [];
  return <aside className={inline ? "calc-in" : "calc"} aria-label="Grafik kalkulyator"><div className="row between"><b>{inline ? 'Grafik kalkulyator' : 'Calculator'}</b>{close && <button className="link" onClick={close}>Close</button>}</div>
    {ex.map((e, i) => <div key={i} className="calc-row"><i style={{ background: COLORS[i] }} /><input aria-label={`Expression ${i + 1}`} value={e} placeholder={['y = 2x + 3', '240/0.8', 'x^2 - 4'][i]} onChange={(v) => setEx(ex.map((o, j) => (j === i ? v.target.value : o)))} /><output className={parsed[i].error ? 'err' : ''}>{parsed[i].error ?? parsed[i].value ?? ''}</output></div>)}
    <canvas ref={cv} width={640} height={480} aria-label="Graph" onPointerDown={(e) => { const c = e.currentTarget, x0 = e.clientX, y0 = e.clientY, v0 = view, k = (2 * view.s) / c.clientWidth; c.setPointerCapture(e.pointerId); c.onpointermove = (m) => setView({ ...v0, x: v0.x - (m.clientX - x0) * k, y: v0.y + (m.clientY - y0) * k }); c.onpointerup = () => { c.onpointermove = null; }; }} />
    {cross.length > 0 && <p role="status">Kesishish: {cross.map(([a, b]) => `(${a}, ${b})`).join(', ')}</p>}
    <div className="row"><button className="btn small ghost" onClick={() => setView({ ...view, s: view.s / 1.6 })}>{inline ? 'Yaqinlash' : 'Zoom in'}</button><button className="btn small ghost" onClick={() => setView({ ...view, s: view.s * 1.6 })}>{inline ? 'Uzoqlash' : 'Zoom out'}</button><button className="btn small ghost" onClick={() => setView({ x: 0, y: 0, s: 10 })}>{inline ? 'Boshiga' : 'Reset'}</button></div>
  </aside>;
}
// Ikki egri chiziqning ko‘rinadigan sohadagi kesishish nuqtalari
export function meet(f: Compiled, g: Compiled): [number, number][] { const d = (x: number) => f(x) - g(x), r = (x: number) => Math.round(x * 1000) / 1000, out: [number, number][] = []; for (let i = -2000; i < 2000; i++) { let a = i / 50, b = (i + 1) / 50; const p = d(a), q = d(b); if (!Number.isFinite(p) || !Number.isFinite(q) || p * q > 0 || (q === 0 && p !== 0)) continue; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (d(a) * d(m) <= 0) b = m; else a = m; } const x = r((a + b) / 2) + 0; if (!out.some((o) => o[0] === x)) out.push([x, r(f(x)) + 0]); if (out.length > 5) break; } return out; }
