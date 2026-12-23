import { CAUSES, skillName } from '@/lib/domain';
import type { studentSummary } from '@/server/admin';
export function Summary({ s }: { s: Awaited<ReturnType<typeof studentSummary>> }) {
  return <><p className="meta"><span>Oxirgi kirish: {s.lastSeenAt.toISOString().slice(0, 10)}</span><span>Tugatilgan dars: {s.lessons.filter((l) => l.finishedAt).length}</span></p>
    {s.mastery.length ? <table><thead><tr><th>Ko‘nikma</th><th className="num">To‘g‘ri</th><th className="num">Jami</th></tr></thead><tbody>{s.mastery.map((m) => <tr key={m.skillCode}><td>{skillName(m.skillCode)}</td><td className="num">{m.correct}</td><td className="num">{m.total}</td></tr>)}</tbody></table> : <p>Hali savol ishlanmagan.</p>}
    {s.causes.length > 0 && <p style={{ marginTop: 12 }}>Ochiq xatolar: {s.causes.map((c) => `${CAUSES.find((x) => x[0] === c.cause)?.[1] ?? 'Sababi belgilanmagan'} (${c.n})`).join(', ')}.</p>}
    {s.exams.length > 0 && <p>Sinovlar: {s.exams.map((e) => `${e.at.toISOString().slice(0, 10)}: ${e.r.correct}/${e.r.total}`).join('; ')}.</p>}</>;
}
