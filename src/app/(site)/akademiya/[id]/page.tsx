import { notFound } from 'next/navigation';
import { GRAPH } from '../../../../../content/graph';
import { Calculator } from '@/components/calculator';
import { Rich, Table } from '@/components/rich';
import { GraphCheck } from '@/components/tools';
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ e?: string }> }) {
  const { id } = await params; if (id === 'erkin') return <div className="narrow"><h1>Erkin kalkulyator</h1><Calculator inline start={((await searchParams).e ?? '').split(';').slice(0, 3).map((x) => x.slice(0, 100))} /></div>;
  const i = GRAPH.findIndex((g) => g.id === id), g = GRAPH[i]; if (!g) notFound();
  return <div className="narrow"><p className="tag">{i + 1} / {GRAPH.length}</p><h1>{g.title}</h1><h2>Nimani kiritaman?</h2>{g.type.length ? <ul>{g.type.map((t) => <li key={t} className="en">{t}</li>)}</ul> : <Table head={['x', 'y']} rows={g.points!.map((p) => p.map(String))} />}<Calculator inline start={g.points ? ['y = 2.4x + 2.5'] : g.type} points={g.points} /><h2>Grafikda nimani ko‘raman?</h2><p><Rich>{g.see}</Rich></p><h2>Javobni qanday tekshiraman?</h2><p><Rich>{g.check}</Rich></p>
    {g.compare && <><h2>Uch usul yonma-yon</h2><Table head={['An’anaviy', 'Qisqa', 'Grafik']} rows={[[g.compare.classic, g.compare.quick, g.compare.graph]]} /></>}<h2>Mashq</h2><p className="en"><Rich>{g.q}</Rich></p><GraphCheck key={g.id} a={g.a} why={g.why} />{GRAPH[i + 1] && <a className="btn" href={`/akademiya/${GRAPH[i + 1].id}`}>Keyingi: {GRAPH[i + 1].title}</a>}</div>;
}
